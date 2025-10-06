import type { WorkflowSummary } from '@/types';
import { deriveKeyNodes } from '@/utils/nodes';

export function buildPreview(workflow: WorkflowSummary): string[] {
  return deriveKeyNodes(workflow.nodes, workflow.metadata.spotlightNodes);
}
