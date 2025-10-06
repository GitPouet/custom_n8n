<template>
  <article
    class="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-n8n-primary/60"
    :class="selected ? 'ring-2 ring-n8n-primary/70' : ''"
    @click="toggleSelect"
  >
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-lg text-lg font-semibold text-white"
          :style="{ background: workflow.metadata.color ?? 'rgba(255,255,255,0.08)' }"
        >
          {{ initials }}
        </div>
        <div>
          <h3 class="text-sm font-semibold text-white">{{ workflow.name }}</h3>
          <p class="text-xs text-white/60">Updated {{ updatedAt }}</p>
        </div>
      </div>
      <span
        class="rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-wide text-white/60"
        :style="{ borderColor: workflow.metadata.color ?? 'rgba(255,255,255,0.2)' }"
      >
        {{ workflow.status }}
      </span>
    </div>

    <div class="mt-3 flex flex-wrap gap-2 text-[11px] text-white/60">
      <span v-for="node in keyNodes" :key="node" class="rounded-full bg-white/10 px-2 py-1">
        {{ node }}
      </span>
    </div>

    <div class="mt-3 flex flex-wrap gap-2 text-[11px] text-white/60">
      <span v-for="tag in workflow.tags" :key="tag.id" class="rounded-full border border-white/10 px-2 py-1">
        {{ tag.name }}
      </span>
      <span v-for="tag in workflow.metadata.tags ?? []" :key="tag" class="rounded-full border border-white/10 px-2 py-1">
        {{ tag }}
      </span>
    </div>

    <footer class="mt-4 flex items-center justify-between text-[11px] text-white/50">
      <label class="flex items-center gap-2">
        <input type="checkbox" :checked="selected" @click.stop="toggleSelectCheckbox" />
        <span>Select</span>
      </label>
      <div class="flex items-center gap-3">
        <button class="text-n8n-primary/80 hover:text-n8n-primary" @click.stop="openCollaboration">
          Share
        </button>
        <button class="text-white/60 hover:text-white" @click.stop="openVersions">
          History
        </button>
      </div>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useEventBus } from '@vueuse/core';
import type { WorkflowSummary } from '@/types';
import { formatWorkflowUpdatedAt } from '@/stores/workflowStore';

const props = defineProps<{ workflow: WorkflowSummary; selected: boolean; keyNodes: string[] }>();
const emit = defineEmits<{ (e: 'toggle-select', additive: boolean): void }>();

const initials = computed(() => {
  if (!props.workflow.name) return 'WF';
  return props.workflow.name
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
});

const updatedAt = computed(() => formatWorkflowUpdatedAt(props.workflow.updatedAt));

function toggleSelect(event: MouseEvent) {
  emit('toggle-select', event.metaKey || event.ctrlKey || event.shiftKey);
}

function toggleSelectCheckbox(event: MouseEvent) {
  emit('toggle-select', event.metaKey || event.ctrlKey || event.shiftKey || true);
}

const versionsBus = useEventBus<string>('workflow:versions');
const collaborationBus = useEventBus<string>('workflow:collaboration');

function openVersions() {
  versionsBus.emit(props.workflow.id);
}

function openCollaboration() {
  collaborationBus.emit(props.workflow.id);
}
</script>
