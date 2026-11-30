import type { FontPair } from '../types.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { measureText, type TextMetrics } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 图例：色块 + 名称。多系列图表共用一份，避免每个类型各写一遍。
 */

export interface LegendEntry {
  label: string;
  color: string;
}

export interface LegendOptions {
  x: number;
  /** 图例文字基线 */
  y: number;
  font: FontPair;
  ink: string;
  fontSize?: number;
  /** 真实字体度量：没给就用经验表 */
  metrics?: TextMetrics;
}

/** 横向图例：从 x 起依次排布色块与名称。 */
export function renderLegend(entries: LegendEntry[], options: LegendOptions): string {
  const fontSize = options.fontSize ?? FONT.axisLabel;
  const parts: string[] = [];
  let cursor = options.x;

  for (const entry of entries) {
    parts.push(
      renderPanel({
        x: cursor,
        y: options.y - 9,
        width: 10,
        height: 10,
        radius: 3,
        fill: entry.color,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [entry.label],
        x: cursor + 16,
        y: options.y,
        fontSize,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: options.ink,
        anchor: 'start',
      }),
    );
    const labelWidth = options.metrics
      ? options.metrics.width(entry.label, fontSize)
      : measureText(entry.label, fontSize);
    cursor += 16 + labelWidth + SPACE.xl;
  }

  return parts.join('');
}
