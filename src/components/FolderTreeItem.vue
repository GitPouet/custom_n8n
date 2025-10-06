<template>
  <li>
    <div class="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-2 py-2">
      <button class="flex items-center gap-2" @click="toggle">
        <span class="text-white/60">{{ expanded ? '-' : '+' }}</span>
        <span class="font-medium text-white">{{ node.name }}</span>
      </button>
      <div class="flex items-center gap-2">
        <button class="rounded border border-white/10 px-2 py-1 text-[10px] text-white/60 hover:text-white" @click="emitMove">
          Move here
        </button>
        <ColorSwatchPicker :color="node.color" @select="emitColorize" />
      </div>
    </div>

    <ul v-if="expanded && node.children.length" class="ml-4 mt-2 space-y-2 border-l border-white/5 pl-2">
      <FolderTreeItem
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        @move="emit('move', $event)"
        @colorize="emit('colorize', $event)"
      />
    </ul>
  </li>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FolderNode } from '@/types';
import ColorSwatchPicker from './ColorSwatchPicker.vue';

const props = defineProps<{ node: FolderNode }>();
const emit = defineEmits<{
  (e: 'move', path: string[]): void;
  (e: 'colorize', payload: { path: string[]; color: string }): void;
}>();

const expanded = ref(true);

function toggle() {
  expanded.value = !expanded.value;
}

function emitMove() {
  emit('move', props.node.path);
}

function emitColorize(color: string) {
  emit('colorize', { path: props.node.path, color });
}
</script>
