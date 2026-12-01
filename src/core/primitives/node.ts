import type { FontPair, TextBehavior, Theme } from '../types.js';
import { fitText } from '../text/layout.js';
import { metricsFor } from '../text/metrics.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath, type NodeShape } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { radiusFor } from '../design/tokens.js';
import { el } from './attrs.js';

export interface NodeOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  description?: string;
  color: string;
  shape?: NodeShape;
  theme: Theme;
  font: FontPair;
  textBehavior: TextBehavior;
  handDrawn: boolean;
  seed: number;
  fontSize?: number;
  /** 描边强化倍率，emphasis 用 */
  strokeScale?: number;
}

export interface FocusFrameOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  shape?: NodeShape;
  color: string;
  strokeWidth?: number;
  /** 框与节点边缘的间距 */
  gap?: number;
  handDrawn: boolean;
  seed: number;
}

/** 焦点框：沿节点外形在外侧描一圈，用于强调重点条目。 */
export function renderFocusFrame(options: FocusFrameOptions): string {
  const { x, y, width, height, color, handDrawn, seed } = options;
  const gap = options.gap ?? 6;
  const shape = options.shape ?? 'rect';
  const path = shapePath(shape, width + gap * 2, height + gap * 2, seed, handDrawn);

  return el(
    'g',
    { transform: `translate(${x - gap}, ${y - gap})` },
    el('path', {
      d: path,
      fill: 'none',
      stroke: color,
      'stroke-width': options.strokeWidth ?? 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
  );
}

export function renderNode(options: NodeOptions): string {
  const {
    x,
    y,
    width,
    height,
    label,
    description,
    color,
    shape = 'rect',
    theme,
    font,
    textBehavior,
    handDrawn,
    seed,
    fontSize = 22,
  } = options;

  const path = shapePath(shape, width, height, seed, handDrawn, radiusFor(width, height, 'node'));
  const family = familyOf(color);
  const ink = family.ink;

  const diamond = shape === 'diamond';
  let paddingX = diamond ? width * 0.18 : 12;
  let paddingY = diamond ? height * 0.18 : 10;
  if (width < 150) {
    paddingX = 8;
    paddingY = 8;
  }

  const contentW = Math.max(10, width - paddingX * 2);
  const contentH = Math.max(10, height - paddingY * 2);

  const baseSize = Math.max(10, Math.min(fontSize, 24)) * (diamond ? 0.75 : 1);
  const descSize = Math.max(10, baseSize * 0.62);

  const metrics = metricsFor(options.font.id);
  const labelFit = fitText(label, {
    maxWidth: contentW,
    fontSize: baseSize,
    behavior: textBehavior,
    maxLines: 2,
    metrics,
  });
  const descFit = description
    ? fitText(description, {
        maxWidth: contentW,
        fontSize: descSize,
        behavior: textBehavior === 'wrap' ? 'wrap' : 'truncate',
        maxLines: 2,
        metrics,
      })
    : null;

  const labelSize = labelFit.fontSize;
  const labelBlockH = labelFit.lines.length * labelSize * 1.22;
  const descBlockH = descFit ? descFit.lines.length * descSize * 1.32 : 0;
  const gap = descFit ? 6 : 0;
  const totalH = labelBlockH + gap + descBlockH;

  const top = (height - totalH) / 2;
  const centerX = width / 2;

  const parts: string[] = [];

  if (handDrawn) {
    parts.push(
      el('path', {
        d: path,
        fill: theme.primaryColor,
        'fill-opacity': 0.1,
        stroke: 'none',
        transform: `translate(4, 4)`,
      }),
    );
  }

  parts.push(el('path', { d: path, fill: family.fill, stroke: 'none' }));

  parts.push(
    el('path', {
      d: path,
      fill: 'none',
      stroke: family.stroke,
      'stroke-width': (handDrawn ? theme.strokeWidth : 1.5) * (options.strokeScale ?? 1),
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }),
  );

  const labelBlock = renderTextBlock({
    lines: labelFit.lines,
    x: centerX,
    y: top + labelSize * 0.85,
    fontSize: labelSize,
    fontFamily: font.latin,
    fontFamilyCjk: font.cjk,
    fill: ink,
    weight: 700,
    lineHeight: 1.22,
  });
  parts.push(labelBlock);

  if (descFit && descFit.lines.length > 0) {
    parts.push(
      renderTextBlock({
        lines: descFit.lines,
        x: centerX,
        y: top + labelBlockH + gap + descSize * 0.85,
        fontSize: descSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: ink,
        opacity: 0.78,
        lineHeight: 1.32,
      }),
    );
  }

  void contentH;
  return el('g', { transform: `translate(${x}, ${y})` }, parts.join(''));
}
