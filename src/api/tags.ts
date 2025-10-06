import { apiClient } from './client';

export interface Tag {
  id: string;
  name: string;
  usageCount?: number;
  color?: string;
}

export async function fetchTags(): Promise<Tag[]> {
  const { data } = await apiClient.get<{ data: Tag[] }>('/tags');
  return data.data;
}
