import { apiClient } from './client';
import type { PluginMetadata } from '@/types';

export interface RawWorkflow {
  id: string;
  name: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  tags: Array<{ id: string; name: string; color?: string }>;
  settings?: Record<string, any> | null;
  nodes?: Array<Record<string, any>>;
  versionId?: string;
  pinned?: boolean;
}

export interface WorkflowVersion {
  id: string;
  version: number;
  createdAt: string;
  createdBy?: string;
  nodes?: Array<Record<string, any>>;
}

export async function fetchWorkflows(): Promise<RawWorkflow[]> {
  const { data } = await apiClient.get<{ data: RawWorkflow[] }>('/workflows');
  return data.data;
}

export async function fetchWorkflowVersions(id: string): Promise<WorkflowVersion[]> {
  const { data } = await apiClient.get<{ data: WorkflowVersion[] }>(`/workflows/${id}/versions`);
  return data.data;
}

export async function updateWorkflowMetadata(
  id: string,
  metadata: PluginMetadata,
  existingSettings: Record<string, any>,
): Promise<void> {
  const nextSettings = {
    ...existingSettings,
    uiPlugin: {
      ...(existingSettings?.uiPlugin ?? {}),
      uxEnhancer: metadata,
    },
  };

  await apiClient.patch(`/workflows/${id}`, {
    settings: nextSettings,
  });
}

export async function deleteWorkflows(ids: string[]): Promise<void> {
  await Promise.all(ids.map((id) => apiClient.delete(`/workflows/${id}`)));
}

export async function duplicateWorkflow(id: string, payload?: Partial<PluginMetadata>): Promise<string> {
  const { data } = await apiClient.post<{ data: { id: string } }>(`/workflows/${id}/duplicate`, {
    overrides: {
      settings: {
        uiPlugin: {
          uxEnhancer: payload ?? {},
        },
      },
    },
  });
  return data.data.id;
}
