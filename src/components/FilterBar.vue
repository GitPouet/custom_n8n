<template>
  <div class="flex flex-wrap gap-2 text-xs">
    <input
      v-model="search"
      type="search"
      placeholder="Search workflows..."
      class="w-48 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-n8n-primary focus:outline-none"
    />

    <Popover label="Status" :count="filterState.statuses.length">
      <div class="flex flex-col gap-1 p-2">
        <label v-for="status in statusOptions" :key="status" class="flex items-center gap-2">
          <input v-model="localStatuses" type="checkbox" :value="status" />
          <span>{{ status }}</span>
        </label>
      </div>
      <template #footer>
        <button class="text-n8n-primary" @click="applyStatuses">Apply</button>
      </template>
    </Popover>

    <Popover label="Color" :count="filterState.colors.length">
      <div class="flex flex-wrap gap-2 p-2">
        <button
          v-for="color in palette"
          :key="color"
          :style="{ background: color }"
          class="h-6 w-6 rounded-full border-2 border-white/20"
          @click="toggleColor(color)"
        />
      </div>
    </Popover>

    <Popover label="Tags" :count="filterState.tags.length">
      <div class="flex max-h-48 flex-col gap-1 overflow-y-auto p-2">
        <label v-for="tag in uniqueTags" :key="tag" class="flex items-center gap-2">
          <input v-model="localTags" type="checkbox" :value="tag" />
          <span>{{ tag }}</span>
        </label>
      </div>
      <template #footer>
        <button class="text-n8n-primary" @click="applyTags">Apply</button>
      </template>
    </Popover>

    <button
      class="ml-auto rounded-full border border-white/10 px-3 py-1 text-white/60 hover:border-white/30 hover:text-white"
      @click="clearFilters"
    >
      Clear
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import Popover from './Popover.vue';
import { useWorkflowStore } from '@/stores/workflowStore';

const workflowStore = useWorkflowStore();

const palette = ['#f87171', '#fb923c', '#facc15', '#34d399', '#60a5fa', '#a78bfa', '#f472b6'];
const statusOptions = ['validated', 'in-progress', 'abandoned', 'draft'];

const search = ref(workflowStore.filterState.searchTerm);
const localStatuses = ref([...workflowStore.filterState.statuses]);
const localTags = ref([...workflowStore.filterState.tags]);

watch(search, (searchTerm) => {
  workflowStore.setFilter({ searchTerm });
});

const uniqueTags = computed(() => {
  const tags = new Set<string>();
  workflowStore.workflows.forEach((workflow) => {
    workflow.tags.forEach((tag) => tags.add(tag.name));
    workflow.metadata.tags?.forEach((tag) => tags.add(tag));
  });
  return Array.from(tags).sort((a, b) => a.localeCompare(b));
});

const filterState = computed(() => workflowStore.filterState);

function applyStatuses() {
  workflowStore.setFilter({ statuses: [...localStatuses.value] });
}

function applyTags() {
  workflowStore.setFilter({ tags: [...localTags.value] });
}

function toggleColor(color: string) {
  const colors = new Set(workflowStore.filterState.colors);
  if (colors.has(color)) {
    colors.delete(color);
  } else {
    colors.add(color);
  }
  workflowStore.setFilter({ colors: Array.from(colors) });
}

function clearFilters() {
  workflowStore.setFilter({
    searchTerm: '',
    colors: [],
    tags: [],
    statuses: [],
    dateRange: undefined,
  });
  search.value = '';
  localStatuses.value = [];
  localTags.value = [];
}
</script>
