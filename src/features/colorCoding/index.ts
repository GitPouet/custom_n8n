import type { WorkflowSummary } from '@/types';

export function getWorkflowColor(workflow: WorkflowSummary): string | undefined {
  return workflow.metadata.color;
}

export function setWorkflowColor(workflow: WorkflowSummary, color: string): WorkflowSummary {
  return {
    ...workflow,
    metadata: {
      ...workflow.metadata,
      color,
    },
  };
}
