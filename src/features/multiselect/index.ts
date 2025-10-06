import { ref } from 'vue';

export function useMultiSelect<T extends { id: string }>(items: () => T[]) {
  const selectedIds = ref<Set<string>>(new Set());

  function toggle(id: string, additive = false) {
    if (!additive) {
      selectedIds.value = new Set([id]);
      return;
    }
    const next = new Set(selectedIds.value);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    selectedIds.value = next;
  }

  function clear() {
    selectedIds.value = new Set();
  }

  return {
    selectedIds,
    toggle,
    clear,
  };
}
