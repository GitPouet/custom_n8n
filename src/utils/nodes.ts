const PRIORITY_NODE_TYPES = [
  'n8n-nodes-base.start',
  'n8n-nodes-base.trigger',
  'n8n-nodes-base.webhook',
  'n8n-nodes-base.if',
  'n8n-nodes-base.httpRequest',
  'n8n-nodes-base.googleSheets',
  'n8n-nodes-base.slack',
  'n8n-nodes-base.set',
  'n8n-nodes-base.function',
];

export function deriveKeyNodes(nodes: Array<Record<string, any>> = [], overrides?: string[]): string[] {
  if (overrides?.length) {
    return overrides;
  }

  const names = nodes
    .filter((node) => node?.type)
    .sort((a, b) => {
      const aPriority = PRIORITY_NODE_TYPES.indexOf(a.type);
      const bPriority = PRIORITY_NODE_TYPES.indexOf(b.type);
      if (aPriority === -1 && bPriority === -1) return 0;
      if (aPriority === -1) return 1;
      if (bPriority === -1) return -1;
      return aPriority - bPriority;
    })
    .slice(0, 4)
    .map((node) => node.name ?? node.type);

  return names;
}
