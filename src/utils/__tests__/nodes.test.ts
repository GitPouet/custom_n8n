import { describe, it, expect } from 'vitest';
import { deriveKeyNodes } from '../nodes';

describe('deriveKeyNodes', () => {
  it('prioritises overrides when provided', () => {
    const result = deriveKeyNodes([], ['Custom Node']);
    expect(result).toEqual(['Custom Node']);
  });

  it('selects up to four nodes based on defaults', () => {
    const nodes = [
      { type: 'n8n-nodes-base.httpRequest', name: 'HTTP Call' },
      { type: 'n8n-nodes-base.slack', name: 'Slack' },
      { type: 'n8n-nodes-base.set', name: 'Set' },
      { type: 'n8n-nodes-base.delay', name: 'Delay' },
      { type: 'n8n-nodes-base.if', name: 'If' },
    ];
    const result = deriveKeyNodes(nodes);
    expect(result.length).toBeLessThanOrEqual(4);
    expect(result[0]).toBe('HTTP Call');
  });
});
