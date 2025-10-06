<template>
  <transition name="fade">
    <div
      v-if="selectedCount"
      class="fixed bottom-6 left-1/2 z-[1050] flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-slate-900/95 px-4 py-2 text-xs text-white shadow-lg backdrop-blur"
    >
      <span class="text-white/70">{{ selectedCount }} selected</span>
      <button class="rounded-full border border-white/10 px-3 py-1" @click="setStatus('validated')">Mark validated</button>
      <button class="rounded-full border border-white/10 px-3 py-1" @click="setStatus('in-progress')">Mark in progress</button>
      <button class="rounded-full border border-white/10 px-3 py-1" @click="setStatus('abandoned')">Mark abandoned</button>
      <ColorSwatchPicker @select="setColor" />
      <button class="rounded-full border border-red-400/30 px-3 py-1 text-red-300" @click="removeSelected">Delete</button>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ColorSwatchPicker from './ColorSwatchPicker.vue';
import { useBatchActions } from '@/composables/useBatchActions';
import { useWorkflowStore } from '@/stores/workflowStore';

const workflowStore = useWorkflowStore();
const { setStatus, setColor, removeSelected } = useBatchActions();

const selectedCount = computed(() => workflowStore.selectedIds.size);
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
