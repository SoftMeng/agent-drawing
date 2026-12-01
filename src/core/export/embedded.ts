import type { DiagramData } from '../types.js';
import type { DiagramType } from '../charts/registry.js';
import { resolveDiagramType } from '../render-options.js';
import { readTextChunk } from './png.js';

/** PNG 内嵌数据的键名。 */
export const EMBED_KEY = 'agent-draw';

/**
 * 内嵌载荷：与 `render --from` 接受的 JSON 同形。
 * 图与数据合体 —— 拿到 PNG 就能改数据重画。
 */
export interface EmbeddedDiagram {
  type: DiagramType;
  data: DiagramData;
}

/** 序列化为内嵌载荷。 */
export function embedPayload(type: DiagramType, data: DiagramData): string {
  return JSON.stringify({ type, data });
}

/** 读回 PNG 内嵌的结构化图表数据；没有或已损坏时返回 undefined。 */
export function readEmbeddedData(png: Buffer): EmbeddedDiagram | undefined {
  const text = readTextChunk(png, EMBED_KEY);
  if (text === undefined) return undefined;

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof parsed !== 'object' || parsed === null) return undefined;

  const record = parsed as Record<string, unknown>;
  const type = resolveDiagramType(typeof record.type === 'string' ? record.type : undefined);
  if (!type || typeof record.data !== 'object' || record.data === null) return undefined;
  return { type, data: record.data as DiagramData };
}
