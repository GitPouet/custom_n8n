import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { FilterState, PluginMetadata, WorkflowSummary } from '@/types';
import { fetchWorkflows, type RawWorkflow, updateWorkflowMetadata } from '@/api/workflows';
import { normalizeMetadata } from '@/utils/metadata';
import { deriveKeyNodes } from '@/utils/nodes';
import { formatISO } from '@/utils/dates';

function toSummary(raw: RawWorkflow): WorkflowSummary {
  const metadata = normalizeMetadata(raw.settings);

  return {
    id: raw.id,
    name: raw.name,
    active: raw.active,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    tags: raw.tags ?? [],
    nodes: raw.nodes ?? [],
    metadata,
    status: metadata.status ?? (raw.active ? 'validated' : 'draft'),
    settings: raw.settings ?? null,
  };
}

export const useWorkflowStore = defineStore('workflows', () => {
  const workflows = ref<WorkflowSummary[]>([]);
  const loading = ref(false);
  const selectedIds = ref<Set<string>>(new Set());
  const filterState = ref<FilterState>({
    searchTerm: '',
    colors: [],
    tags: [],
    statuses: [],
    dateRange: undefined,
  });

  async function hydrate() {
    loading.value = true;
    try {
      const raw = await fetchWorkflows();
      workflows.value = raw.map(toSummary);
    } finally {
      loading.value = false;
    }
  }

  function updateSelection(id: string, multiple = false) {
    if (!multiple) {
      selectedIds.value = new Set([id]);
      return;
    }

    const next = new Set(selectedIds.value);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    selectedIds.value = next;
  }

  function clearSelection() {
    selectedIds.value = new Set();
  }

  function setFilter(partial: Partial<FilterState>) {
    filterState.value = { ...filterState.value, ...partial };
  }

  const filteredWorkflows = computed(() => {
    return workflows.value.filter((workflow) => {
      const { searchTerm, colors, tags, statuses, dateRange } = filterState.value;
      if (searchTerm && !workflow.name.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }

      if (colors.length && (!workflow.metadata.color || !colors.includes(workflow.metadata.color))) {
        return false;
      }

      if (tags.length) {
        const workflowTagNames = new Set([
          ...workflow.tags.map((tag) => tag.name),
          ...(workflow.metadata.tags ?? []),
        ]);
        if (!tags.every((tag) => workflowTagNames.has(tag))) {
          return false;
        }
      }

      if (statuses.length && !statuses.includes(workflow.status)) {
        return false;
      }

      if (dateRange?.from && new Date(workflow.updatedAt) < new Date(dateRange.from)) {
        return false;
      }

      if (dateRange?.to && new Date(workflow.updatedAt) > new Date(dateRange.to)) {
        return false;
      }

      return true;
    });
  });

  const workflowCountByStatus = computed(() => {
    return filteredWorkflows.value.reduce<Record<string, number>>((acc, workflow) => {
      acc[workflow.status] = (acc[workflow.status] ?? 0) + 1;
      return acc;
    }, {});
  });

  const keyNodeMap = computed(() => {
    return workflows.value.reduce<Record<string, string[]>>((acc, workflow) => {
      acc[workflow.id] = deriveKeyNodes(workflow.nodes, workflow.metadata.spotlightNodes);
      return acc;
    }, {});
  });

  async function applyMetadata(workflowId: string, metadata: PluginMetadata) {
    const existing = workflows.value.find((workflow) => workflow.id === workflowId)?.settings ?? {};
    await updateWorkflowMetadata(workflowId, metadata, existing ?? {});
    const index = workflows.value.findIndex((workflow) => workflow.id === workflowId);
    if (index >= 0) {
      workflows.value[index] = {
        ...workflows.value[index],
        metadata,
        status: metadata.status ?? workflows.value[index].status,
        settings: {
          ...(existing ?? {}),
          uiPlugin: {
            ...(existing?.uiPlugin ?? {}),
            uxEnhancer: metadata,
          },
        },
      };
    }
  }

  function upsertWorkflow(raw: RawWorkflow) {
    const summary = toSummary(raw);
    const index = workflows.value.findIndex((workflow) => workflow.id === raw.id);
    if (index >= 0) {
      workflows.value[index] = summary;
    } else {
      workflows.value = [...workflows.value, summary];
    }
  }

  return {
    workflows,
    loading,
    filteredWorkflows,
    workflowCountByStatus,
    keyNodeMap,
    selectedIds,
    filterState,
    hydrate,
    updateSelection,
    clearSelection,
    setFilter,
    applyMetadata,
    upsertWorkflow,
  };
});

export type WorkflowStore = ReturnType<typeof useWorkflowStore>;

export function formatWorkflowUpdatedAt(updatedAt: string): string {
  return formatISO(updatedAt);
}
