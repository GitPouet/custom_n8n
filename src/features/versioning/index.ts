import type { WorkflowVersion } from '@/api/workflows';

export function summarizeVersion(version: WorkflowVersion): string {
  if (!version.nodes?.length) return 'No node metadata available';
  return version.nodes
    .slice(0, 5)
    .map((node) => `${node.name ?? node.id} (${node.type})`)
    .join('\n');
}
