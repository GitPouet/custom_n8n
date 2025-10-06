import { apiClient } from './client';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export async function fetchUsers(): Promise<User[]> {
  const { data } = await apiClient.get<{ data: User[] }>('/users');
  return data.data;
}

export interface SharePayload {
  userId: string;
  role: 'viewer' | 'editor' | 'owner';
}

export async function shareWorkflow(workflowId: string, payload: SharePayload[]): Promise<void> {
  await apiClient.post(`/workflows/${workflowId}/share`, { shareWithIds: payload });
}

export async function revokeWorkflowShare(workflowId: string, userId: string): Promise<void> {
  await apiClient.delete(`/workflows/${workflowId}/share`, { data: { userId } });
}
