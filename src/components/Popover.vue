<template>
  <div data-popover-root class="relative">
    <button
      class="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/70 hover:border-white/30 hover:text-white"
      @click="toggle"
    >
      <span>{{ label }}</span>
      <span v-if="count" class="rounded bg-white/10 px-1 text-[10px] text-white/80">{{ count }}</span>
    </button>

    <transition name="fade">
      <div
        v-if="open"
        class="absolute right-0 top-[calc(100%+4px)] z-50 w-60 rounded-lg border border-white/10 bg-slate-900/95 p-2 text-white shadow-lg backdrop-blur"
      >
        <slot />
        <div v-if="$slots.footer" class="mt-2 border-t border-white/10 pt-2 text-right text-xs">
          <slot name="footer" />
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue';

defineProps<{ label: string; count?: number }>();

const open = ref(false);

function toggle() {
  open.value = !open.value;
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('[data-popover-root]')) {
    open.value = false;
  }
}

document.addEventListener('click', handleDocumentClick);

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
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
