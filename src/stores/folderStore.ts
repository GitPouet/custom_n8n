import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { FolderNode } from '@/types';
import { useWorkflowStore } from './workflowStore';

function ensurePath(map: Map<string, FolderNode>, path: string[]): FolderNode {
  let node: FolderNode | undefined;
  const segments: string[] = [];

  path.forEach((segment) => {
    segments.push(segment);
    const key = segments.join('/');
    let current = map.get(key);
    if (!current) {
      current = {
        id: key,
        name: segment,
        path: [...segments],
        color: undefined,
        workflows: [],
        tags: [],
        children: [],
      };
      map.set(key, current);
    }
    node = current;
  });

  return node!;
}

function mapToTree(map: Map<string, FolderNode>): FolderNode[] {
  const tree: FolderNode[] = [];
  map.forEach((node) => {
    node.children = []; // reset for deterministic rebuild
  });

  map.forEach((node) => {
    if (node.path.length === 1) {
      tree.push(node);
      return;
    }
    const parentPath = node.path.slice(0, -1).join('/');
    const parent = map.get(parentPath);
    if (parent) {
      parent.children.push(node);
    } else {
      tree.push(node);
    }
  });

  tree.sort((a, b) => a.name.localeCompare(b.name));
  tree.forEach((node) => node.children.sort((a, b) => a.name.localeCompare(b.name)));
  return tree;
}

export const useFolderStore = defineStore('folders', () => {
  const workflowStore = useWorkflowStore();
  const pendingOperations = ref(false);

  const folderTree = computed<FolderNode[]>(() => {
    const map = new Map<string, FolderNode>();
    workflowStore.workflows.forEach((workflow) => {
      const path = workflow.metadata.folderPath;
      if (!path?.length) {
        return;
      }
      const node = ensurePath(map, path);
      node.workflows.push(workflow.id);
      const tags = new Set(node.tags);
      workflow.tags.forEach((tag) => tags.add(tag.name));
      workflow.metadata.tags?.forEach((tag) => tags.add(tag));
      node.tags = Array.from(tags);
      if (!node.color && workflow.metadata.color) {
        node.color = workflow.metadata.color;
      }
    });

    return mapToTree(map);
  });

  async function moveToFolder(workflowIds: string[], path: string[]) {
    pendingOperations.value = true;
    try {
      await Promise.all(
        workflowIds.map((workflowId) => {
          const current = workflowStore.workflows.find((workflow) => workflow.id === workflowId);
          const metadata = current?.metadata ?? {};
          return workflowStore.applyMetadata(workflowId, { ...metadata, folderPath: path });
        }),
      );
    } finally {
      pendingOperations.value = false;
    }
  }

  async function colorizeFolder(path: string[], color: string) {
    pendingOperations.value = true;
    try {
      const workflows = workflowStore.workflows.filter(
        (workflow) => workflow.metadata.folderPath?.join('/') === path.join('/'),
      );
      await Promise.all(
        workflows.map((workflow) => workflowStore.applyMetadata(workflow.id, { ...workflow.metadata, color })),
      );
    } finally {
      pendingOperations.value = false;
    }
  }

  return {
    folderTree,
    pendingOperations,
    moveToFolder,
    colorizeFolder,
  };
});
