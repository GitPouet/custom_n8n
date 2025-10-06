import type { WorkflowSummary } from '@/types';

export function collectFolderTags(workflows: WorkflowSummary[]): string[] {
  const tags = new Set<string>();
  workflows.forEach((workflow) => {
    workflow.tags.forEach((tag) => tags.add(tag.name));
    workflow.metadata.tags?.forEach((tag) => tags.add(tag));
  });
  return Array.from(tags);
}
