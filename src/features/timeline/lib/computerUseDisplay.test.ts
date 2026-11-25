import { buildComputerUseStep, isComputerUseTool } from './computerUseDisplay';
import type { TimelineNode } from './timelineState';

function toolNode(overrides: Partial<TimelineNode>): TimelineNode {
  return { id: 'tool_1', kind: 'tool', toolName: 'computer_click', ts: 1, ...overrides } as TimelineNode;
}

describe('computerUseDisplay', () => {
  it('recognizes only computer_* tools', () => {
    expect(isComputerUseTool(toolNode({}))).toBe(true);
    expect(isComputerUseTool(toolNode({ toolName: 'surface_click' }))).toBe(false);
    expect(isComputerUseTool(toolNode({ kind: 'content' as TimelineNode['kind'] }))).toBe(false);
  });

  it('reads the saved screenshot as a Chat resource and the action summary', () => {
    const step = buildComputerUseStep(toolNode({
      argsText: JSON.stringify({ app: '微信', elementIndex: '12' }),
      result: { text: JSON.stringify({
        ok: true, app: '微信', action: 'click element 12',
        screenshot: { url: '@chat/computer-screenshot-1.jpg', referenceName: 'computer-screenshot-1.jpg', mimeType: 'image/jpeg', sizeBytes: 2048 },
      }) } as TimelineNode['result'],
    }));
    expect(step).toMatchObject({ app: '微信', action: 'click element 12', failed: false });
    expect(step.screenshot).toEqual({ index: 0, url: '@chat/computer-screenshot-1.jpg', name: 'computer-screenshot-1.jpg', mimeType: 'image/jpeg', sizeBytes: 2048 });
  });

  it('marks failed steps and never invents a screenshot', () => {
    const step = buildComputerUseStep(toolNode({
      argsText: JSON.stringify({ app: 'Notes' }),
      result: { text: JSON.stringify({ ok: false, error: { code: 'app_denied' } }) } as TimelineNode['result'],
    }));
    expect(step.failed).toBe(true);
    expect(step.app).toBe('Notes');
    expect(step.screenshot).toBeUndefined();
  });
});
