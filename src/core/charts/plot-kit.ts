import type { FontPair } from '../types.js';
import type { TextMetrics } from '../text/metrics.js';
import type { Rect } from '../util/geometry.js';
import { FONT, SPACE } from '../design/tokens.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { shapePath } from '../shape/paths.js';

/**
 * 绘图区留白的共用解法。
 * 间距规则只此一处：图表类型描述「要什么」，不各自算留白。
 */

/** 纵轴刻度值列的留白宽度。 */
export function valueGutter(labels: string[], metrics: TextMetrics, fontSize = FONT.axisLabel): number {
  const width = Math.max(...labels.map((label) => metrics.width(label, fontSize)));
  return width + SPACE.md;
}

/** 行标签列的宽度；封顶，避免长标签吃掉绘图区。 */
export function labelGutter(
  labels: string[],
  metrics: TextMetrics,
  options: { fontSize?: number; cap?: number } = {},
): number {
  const fontSize = options.fontSize ?? FONT.axisLabel;
  const width = Math.max(...labels.map((label) => metrics.width(label, fontSize))) + SPACE.lg;
  return Math.min(options.cap ?? 220, width);
}

export interface RowSlots {
  /** 第一行的顶边 */
  top: number;
  /** 整块高度 */
  height: number;
  /** 单行高度 */
  slot: number;
}

/** 行槽：行高封顶，整块在绘图区里居中（条形不该摊满整幅画布）。 */
export function rowSlots(area: Rect, count: number, maxRowHeight: number): RowSlots {
  const slot = Math.min(maxRowHeight, area.height / Math.max(1, count));
  const height = slot * count;
  return { top: area.y + (area.height - height) / 2, height, slot };
}

/** 内容块在区域里居中。 */
export function centerBlock(area: Rect, width: number, height: number): { x: number; y: number } {
  return {
    x: area.x + (area.width - width) / 2,
    y: area.y + (area.height - height) / 2,
  };
}

/** 行槽封顶后的网格区域：行高不摊满画布，整块在内容区里居中。 */
export function gridArea(area: Rect, rows: number, maxRowHeight: number): Rect {
  const slots = rowSlots(area, rows, maxRowHeight);
  return { x: area.x, y: slots.top, width: area.width, height: slots.height };
}


/** 比例条：整条轨道 + 按占比填充的部分。 */
export function renderProportionBar(
  box: Rect,
  ratio: number,
  color: string,
  options: { track: string; seed: number; handDrawn: boolean },
): string {
  const width = Math.max(2, box.width * Math.max(0, Math.min(1, ratio)));
  return [
    renderSurface({
      path: shapePath('rect', box.width, box.height, options.seed, options.handDrawn, box.height / 2),
      x: box.x,
      y: box.y,
      fill: options.track,
    }),
    renderSurface({
      path: shapePath('rect', width, box.height, options.seed + 1, options.handDrawn, box.height / 2),
      x: box.x,
      y: box.y,
      fill: color,
    }),
  ].join('');
}

export interface ScoreRowSpec {
  box: Rect;
  label: string;
  /** 数值文案（已格式化） */
  score: string;
  /** 占比 0~1 */
  ratio: number;
  /** 目标刻度位置 0~1，缺省不画 */
  target?: number;
  color: string;
  font: FontPair;
  seed: number;
  handDrawn: boolean;
}

/** 得分行：左侧标签，中间比例条（可带目标刻度），右侧数值。 */
export function renderScoreRow(spec: ScoreRowSpec): string {
  const { box } = spec;
  const labelW = Math.min(150, box.width * 0.24);
  const scoreW = 92;
  const barX = box.x + labelW;
  const barWidth = box.width - labelW - scoreW;
  const centerY = box.y + box.height / 2;

  const parts: string[] = [
    renderTextBlock({
      lines: [spec.label],
      x: box.x,
      y: centerY + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
    renderProportionBar(
      { x: barX, y: centerY - 7, width: barWidth, height: 14 },
      spec.ratio,
      spec.color,
      { track: DIAGRAM.emptyCell, seed: spec.seed, handDrawn: spec.handDrawn },
    ),
    renderTextBlock({
      lines: [spec.score],
      x: box.x + box.width,
      y: centerY + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'end',
      weight: 600,
    }),
  ];

  if (spec.target !== undefined) {
    const x = barX + barWidth * Math.max(0, Math.min(1, spec.target));
    parts.push(
      renderSurface({
        path: shapePath('rect', 2.5, 24, spec.seed + 1, spec.handDrawn, 1.2),
        x: x - 1.25,
        y: centerY - 12,
        fill: DIAGRAM.connectorInk,
      }),
    );
  }
  return parts.join('');
}
