import type { GeneratedImage } from './imageGenerationDisplay';
import type { TimelineNode } from './timelineState';

export interface ComputerUseStep {
  node: TimelineNode;
  app: string;
  action: string;
  failed: boolean;
  screenshot?: GeneratedImage;
}

function record(value: unknown): Record<string, unknown> | null {
  if (typeof value === 'string') {
    try { return record(JSON.parse(value)); } catch { return null; }
  }
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown> : null;
}

const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';

export function isComputerUseTool(node: TimelineNode): boolean {
  return node.kind === 'tool' && /^computer_[a-z_]+$/u.test(node.toolName?.trim() || '');
}

/** Only the computer_* result contract is read; the saved screenshot URL is a Chat resource. */
export function buildComputerUseStep(node: TimelineNode): ComputerUseStep {
  const args = record(node.argsText);
  const result = record(node.result?.text);
  const shot = record(result?.screenshot);
  const url = text(shot?.url);
  const name = text(shot?.referenceName) || url.split('/').pop() || 'screenshot.jpg';
  return {
    node,
    app: text(result?.app) || text(args?.app),
    action: text(result?.action),
    failed: node.status === 'failed' || node.status === 'error' || result?.ok === false,
    screenshot: url ? {
      index: 0, url, name,
      mimeType: text(shot?.mimeType) || undefined,
      sizeBytes: typeof shot?.sizeBytes === 'number' ? shot.sizeBytes : undefined,
    } : undefined,
  };
}
