import type { PluginMetadata } from '@/types';

export function addCollaborator(metadata: PluginMetadata, userId: string): PluginMetadata {
  const collaborators = new Set(metadata.collaborators ?? []);
  collaborators.add(userId);
  return { ...metadata, collaborators: Array.from(collaborators) };
}

export function removeCollaborator(metadata: PluginMetadata, userId: string): PluginMetadata {
  const collaborators = new Set(metadata.collaborators ?? []);
  collaborators.delete(userId);
  return { ...metadata, collaborators: Array.from(collaborators) };
}
