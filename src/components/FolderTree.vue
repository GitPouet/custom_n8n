<template>
  <div class="h-full overflow-y-auto p-3 text-xs text-white/70">
    <header class="mb-3 flex items-center justify-between">
      <h3 class="text-sm font-semibold text-white">Folders</h3>
      <button class="rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-wide" @click="clearSelection">
        Clear
      </button>
    </header>

    <div v-if="!tree.length" class="text-xs text-white/50">
      Workflows without a folder appear here.
    </div>

    <ul v-else class="space-y-2">
      <FolderTreeItem
        v-for="node in tree"
        :key="node.id"
        :node="node"
        @move="move"
        @colorize="onColorize"
      />
    </ul>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia';
import FolderTreeItem from './FolderTreeItem.vue';
import { useFolderStore } from '@/stores/folderStore';
import { useWorkflowStore } from '@/stores/workflowStore';

const folderStore = useFolderStore();
const workflowStore = useWorkflowStore();
const { folderTree: tree } = storeToRefs(folderStore);

function move(path: string[]) {
  const ids = Array.from(workflowStore.selectedIds);
  if (!ids.length) return;
  folderStore.moveToFolder(ids, path);
}

function onColorize(payload: { path: string[]; color: string }) {
  folderStore.colorizeFolder(payload.path, payload.color);
}

function clearSelection() {
  workflowStore.clearSelection();
}
</script>
