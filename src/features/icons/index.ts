import type { WorkflowSummary } from '@/types';

const ICON_FALLBACK = '⚙️';

const NODE_ICON_MAP: Record<string, string> = {
  'n8n-nodes-base.httpRequest': '🌐',
  'n8n-nodes-base.slack': '💬',
  'n8n-nodes-base.googleSheets': '📊',
  'n8n-nodes-base.if': '🔀',
  'n8n-nodes-base.start': '🚀',
};

export function resolveWorkflowIcon(workflow: WorkflowSummary): string {
  if (workflow.metadata.icon) {
    return workflow.metadata.icon;
  }
  const keyNode = workflow.nodes?.[0]?.type;
  if (keyNode && NODE_ICON_MAP[keyNode]) {
    return NODE_ICON_MAP[keyNode];
  }
  return ICON_FALLBACK;
}
