import type { FontPair, Theme } from '../types.js';
import { fitText } from '../text/layout.js';
import { metricsFor } from '../text/metrics.js';
import { renderTextBlock } from '../text/render.js';
import { el } from './attrs.js';

export interface TitleOptions {
  title: string;
  width: number;
  y?: number;
  theme: Theme;
  font: FontPair;
  handDrawn: boolean;
  /** 标题色；缺省用主题色 */
  color?: string;
}

export function renderTitle(options: TitleOptions): string {
  const { title, width, y = 56, theme, font, handDrawn } = options;
  const color = options.color ?? theme.primaryColor;
  if (!title) return '';

  const fontSize = handDrawn ? 32 : 28;
  const fit = fitText(title, {
    maxWidth: width * 0.86,
    fontSize,
    behavior: 'shrink',
    minFontSize: 18,
    maxLines: 2,
    metrics: metricsFor(options.font.id),
  });

  const block = renderTextBlock({
    lines: fit.lines,
    x: width / 2,
    y,
    fontSize: fit.fontSize,
    fontFamily: font.latin,
    fontFamilyCjk: font.cjk,
    fill: color,
    weight: handDrawn ? 600 : 700,
    lineHeight: 1.2,
  });

  if (!handDrawn) return block;

  const underline = el('path', {
    d: `M ${width / 2 - 120} ${y + 14} Q ${width / 2} ${y + 24} ${width / 2 + 120} ${y + 14}`,
    fill: 'none',
    stroke: color,
    'stroke-width': 2,
    'stroke-linecap': 'round',
    opacity: 0.5,
  });

  return block + underline;
}
