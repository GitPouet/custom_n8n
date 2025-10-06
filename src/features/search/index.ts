import type { WorkflowSummary } from '@/types';
import type { FilterState } from '@/types';

export function filterWorkflows(workflows: WorkflowSummary[], filters: FilterState): WorkflowSummary[] {
  return workflows.filter((workflow) => {
    if (filters.searchTerm && !workflow.name.toLowerCase().includes(filters.searchTerm.toLowerCase())) {
      return false;
    }

    if (filters.colors.length && (!workflow.metadata.color || !filters.colors.includes(workflow.metadata.color))) {
      return false;
    }

    if (filters.tags.length) {
      const tags = new Set([
        ...workflow.tags.map((tag) => tag.name),
        ...(workflow.metadata.tags ?? []),
      ]);
      if (!filters.tags.every((tag) => tags.has(tag))) {
        return false;
      }
    }

    if (filters.statuses.length && !filters.statuses.includes(workflow.status)) {
      return false;
    }

    if (filters.dateRange?.from && new Date(workflow.updatedAt) < new Date(filters.dateRange.from)) {
      return false;
    }

    if (filters.dateRange?.to && new Date(workflow.updatedAt) > new Date(filters.dateRange.to)) {
      return false;
    }

    return true;
  });
}
