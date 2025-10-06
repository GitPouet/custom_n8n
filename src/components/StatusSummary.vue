<template>
  <div class="flex items-center gap-3">
    <div v-for="(count, status) in counts" :key="status" class="flex items-center gap-1">
      <span class="h-2 w-2 rounded-full" :style="{ background: statusColor(status) }" />
      <span>{{ status }}: {{ count }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ counts: Record<string, number> }>();

function statusColor(status: string) {
  switch (status) {
    case 'validated':
      return '#34d399';
    case 'in-progress':
      return '#60a5fa';
    case 'abandoned':
      return '#f87171';
    case 'draft':
      return '#facc15';
    default:
      return '#a78bfa';
  }
}
</script>
