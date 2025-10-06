import type { PluginMetadata } from '@/types';

export function normalizeMetadata(settings?: Record<string, any> | null): PluginMetadata {
  const defaultValue: PluginMetadata = {};
  if (!settings) {
    return defaultValue;
  }

  const metadata = settings.uiPlugin?.uxEnhancer ?? settings.uxEnhancer ?? {};
  if (typeof metadata !== 'object' || metadata === null) {
    return defaultValue;
  }

  return {
    ...metadata,
    folderPath: Array.isArray(metadata.folderPath) ? metadata.folderPath : undefined,
    tags: Array.isArray(metadata.tags) ? metadata.tags : undefined,
    spotlightNodes: Array.isArray(metadata.spotlightNodes) ? metadata.spotlightNodes : undefined,
    collaborators: Array.isArray(metadata.collaborators) ? metadata.collaborators : undefined,
  };
}
