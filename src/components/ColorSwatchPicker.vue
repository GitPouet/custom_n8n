<template>
  <div data-color-picker class="relative">
    <button
      class="h-6 w-6 rounded-full border border-white/20"
      :style="{ background: color || 'transparent' }"
      @click="toggle"
    />
    <transition name="fade">
      <div
        v-if="open"
        class="absolute right-0 top-[calc(100%+4px)] flex w-28 flex-wrap gap-2 rounded-lg border border-white/10 bg-slate-900/95 p-2 shadow-lg"
      >
        <button
          v-for="swatch in palette"
          :key="swatch"
          class="h-6 w-6 rounded-full border border-white/20"
          :style="{ background: swatch }"
          @click.stop="select(swatch)"
        />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';

defineProps<{ color?: string }>();
const emit = defineEmits<{ (e: 'select', color: string): void }>();

const palette = ['#f97316', '#facc15', '#34d399', '#60a5fa', '#a78bfa', '#f472b6', '#f87171'];
const open = ref(false);

function toggle() {
  open.value = !open.value;
}

function select(color: string) {
  emit('select', color);
  open.value = false;
}

function handleClick(event: MouseEvent) {
  if (!(event.target as HTMLElement).closest('[data-color-picker]')) {
    open.value = false;
  }
}

document.addEventListener('click', handleClick);

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClick);
});
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
