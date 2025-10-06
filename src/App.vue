<template>
  <div class="pointer-events-auto fixed bottom-6 right-6 z-[1000] max-h-[85vh] w-[540px] overflow-hidden text-gray-100">
    <section class="plugin-surface flex h-full flex-col bg-slate-900/80 backdrop-blur">
      <header class="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div>
          <h2 class="text-lg font-semibold">Workflow Explorer</h2>
          <p class="text-xs text-white/60">Enhanced view for quick triage and collaboration</p>
        </div>
        <button
          class="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70 transition hover:border-white/30 hover:text-white"
          @click="refresh"
        >
          Refresh
        </button>
      </header>

      <FilterBar class="border-b border-white/5 px-4 py-3" />

      <main class="flex h-full flex-1 gap-3 overflow-hidden">
        <div class="flex-1 overflow-y-auto px-4 pb-4 pt-3">
          <WorkflowGrid />
        </div>
        <aside class="hidden w-48 border-l border-white/10 bg-white/5 md:block">
          <FolderTree />
        </aside>
      </main>

      <footer class="flex items-center justify-between border-t border-white/10 px-4 py-2 text-xs text-white/50">
        <span>Selected: {{ selectedCount }}</span>
        <StatusSummary :counts="workflowCountByStatus" />
      </footer>
    </section>

    <VersionDrawer />
    <CollaborationSheet />
  </div>
  <BatchActionBar />
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import FilterBar from '@/components/FilterBar.vue';
import WorkflowGrid from '@/components/WorkflowGrid.vue';
import StatusSummary from '@/components/StatusSummary.vue';
import FolderTree from '@/components/FolderTree.vue';
import VersionDrawer from '@/components/VersionDrawer.vue';
import CollaborationSheet from '@/components/CollaborationSheet.vue';
import BatchActionBar from '@/components/BatchActionBar.vue';
import { useWorkflowStore } from '@/stores/workflowStore';

const workflowStore = useWorkflowStore();
const { workflowCountByStatus, selectedIds } = storeToRefs(workflowStore);

const selectedCount = computed(() => selectedIds.value.size);

async function refresh() {
  await workflowStore.hydrate();
}

onMounted(() => {
  workflowStore.hydrate();
});
</script>
