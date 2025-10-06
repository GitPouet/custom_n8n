<template>
  <transition name="slide">
    <aside
      v-if="open"
      class="fixed inset-y-0 right-0 z-[1100] w-[420px] overflow-y-auto border-l border-white/10 bg-slate-900/95 p-4 text-white backdrop-blur"
    >
      <header class="mb-4 flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold">Version history</h3>
          <p class="text-xs text-white/60">Workflow {{ workflowId }}</p>
        </div>
        <button class="text-white/60 hover:text-white" @click="close">Close</button>
      </header>

      <div v-if="loading" class="py-6 text-white/60">Loading…</div>

      <ul v-else class="space-y-3">
        <li v-for="version in versions" :key="version.id" class="rounded-lg border border-white/10 bg-white/5 p-3">
          <header class="flex items-center justify-between text-sm">
            <span class="font-semibold">Version {{ version.version }}</span>
            <span class="text-xs text-white/60">{{ format(version.createdAt) }}</span>
          </header>
          <p v-if="version.createdBy" class="mt-2 text-xs text-white/50">By {{ version.createdBy }}</p>
          <pre v-if="versionSummary(version)" class="mt-2 max-h-24 overflow-auto rounded bg-black/30 p-2 text-[10px] leading-relaxed">
{{ versionSummary(version) }}
          </pre>
        </li>
      </ul>
    </aside>
  </transition>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useEventBus } from '@vueuse/core';
import { fetchWorkflowVersions, type WorkflowVersion } from '@/api/workflows';
import { formatISO } from '@/utils/dates';

const workflowId = ref<string | null>(null);
const versions = ref<WorkflowVersion[]>([]);
const open = ref(false);
const loading = ref(false);

const bus = useEventBus<string>('workflow:versions');
bus.on(async (id) => {
  workflowId.value = id;
  open.value = true;
  loading.value = true;
  try {
    versions.value = await fetchWorkflowVersions(id);
  } catch (error) {
    console.error('[n8n-ux-enhancer] Failed to load versions', error);
  } finally {
    loading.value = false;
  }
});

function close() {
  open.value = false;
  workflowId.value = null;
}

function format(value: string) {
  return formatISO(value);
}

function versionSummary(version: WorkflowVersion) {
  if (!version.nodes?.length) return '';
  const names = version.nodes
    .slice(0, 5)
    .map((node) => `${node.name ?? node.id} (${node.type})`)
    .join('\n');
  return names;
}
</script>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.slide-enter-from,
.slide-leave-to {
  transform: translateX(40px);
  opacity: 0;
}
</style>
