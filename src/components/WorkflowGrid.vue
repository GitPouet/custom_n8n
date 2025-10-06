<template>
  <div>
    <div v-if="loading" class="flex items-center justify-center py-12 text-white/60">
      Loading workflows…
    </div>

    <div v-else-if="!workflows.length" class="flex flex-col items-center justify-center gap-2 py-12 text-white/60">
      <span>No workflows match the current filters.</span>
      <button class="text-n8n-primary" @click="clearFilters">Remove filters</button>
    </div>

    <div v-else class="grid grid-cols-1 gap-3">
      <WorkflowCard
        v-for="workflow in workflows"
        :key="workflow.id"
        :workflow="workflow"
        :selected="selection.has(workflow.id)"
        :key-nodes="keyNodeMap[workflow.id] ?? []"
        @toggle-select="toggleSelect(workflow.id, $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import WorkflowCard from './WorkflowCard.vue';
import { useWorkflowStore } from '@/stores/workflowStore';

const workflowStore = useWorkflowStore();
const { filteredWorkflows: workflows, loading, selectedIds, keyNodeMap } = storeToRefs(workflowStore);

const selection = selectedIds;

function toggleSelect(id: string, additive: boolean) {
  workflowStore.updateSelection(id, additive);
}

function clearFilters() {
  workflowStore.setFilter({
    searchTerm: '',
    colors: [],
    tags: [],
    statuses: [],
    dateRange: undefined,
  });
}
</script>
