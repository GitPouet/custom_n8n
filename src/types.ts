export type WorkflowStatus = 'validated' | 'in-progress' | 'abandoned' | 'draft' | 'archived' | string;

export interface PluginMetadata {
  color?: string;
  status?: WorkflowStatus;
  icon?: string;
  folderPath?: string[];
  tags?: string[];
  spotlightNodes?: string[];
  collaborators?: string[];
  notes?: string;
}

export interface WorkflowSummary {
  id: string;
  name: string;
  active: boolean;
  updatedAt: string;
  createdAt: string;
  tags: Array<{ id: string; name: string; color?: string }>;
  nodes: Array<Record<string, any>>;
  metadata: PluginMetadata;
  status: WorkflowStatus;
  settings?: Record<string, any> | null;
}

export interface FolderNode {
  id: string;
  name: string;
  color?: string;
  path: string[];
  children: FolderNode[];
  workflows: string[];
  tags: string[];
}

export interface FilterState {
  searchTerm: string;
  colors: string[];
  tags: string[];
  statuses: WorkflowStatus[];
  dateRange?: { from: string | null; to: string | null };
}
