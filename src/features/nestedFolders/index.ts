import type { FolderNode } from '@/types';

export function flattenFolders(nodes: FolderNode[], prefix: string[] = []): FolderNode[] {
  return nodes.flatMap((node) => [node, ...flattenFolders(node.children, node.path)]);
}
