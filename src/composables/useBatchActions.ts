import { computed } from 'vue';
import { deleteWorkflows } from '@/api/workflows';
import type { PluginMetadata, WorkflowStatus } from '@/types';
import { useWorkflowStore } from '@/stores/workflowStore';

export function useBatchActions() {
  const workflowStore = useWorkflowStore();
  const selectedIds = computed(() => Array.from(workflowStore.selectedIds));

  async function setStatus(status: WorkflowStatus) {
    if (!selectedIds.value.length) return;
    await Promise.all(
      selectedIds.value.map(async (id) => {
        const workflow = workflowStore.workflows.find((item) => item.id === id);
        if (!workflow) return;
        await workflowStore.applyMetadata(id, { ...workflow.metadata, status });
      }),
    );
  }

  async function setColor(color: string) {
    if (!selectedIds.value.length) return;
    await Promise.all(
      selectedIds.value.map(async (id) => {
        const workflow = workflowStore.workflows.find((item) => item.id === id);
        if (!workflow) return;
        await workflowStore.applyMetadata(id, { ...workflow.metadata, color });
      }),
    );
  }

  async function setTags(tags: string[]) {
    if (!selectedIds.value.length) return;
    await Promise.all(
      selectedIds.value.map(async (id) => {
        const workflow = workflowStore.workflows.find((item) => item.id === id);
        if (!workflow) return;
        const metadata: PluginMetadata = { ...workflow.metadata, tags };
        await workflowStore.applyMetadata(id, metadata);
      }),
    );
  }

  async function removeSelected() {
    if (!selectedIds.value.length) return;
    await deleteWorkflows(selectedIds.value);
    await workflowStore.hydrate();
    workflowStore.clearSelection();
  }

  return {
    selectedIds,
    setStatus,
    setColor,
    setTags,
    removeSelected,
  };
}
