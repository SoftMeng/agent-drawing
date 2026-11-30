import type { FontPair } from '../types.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { FONT } from '../design/tokens.js';
import type { Rect } from '../util/geometry.js';

/**
 * 轴系图表的共用件：绘图区、数值比例尺、分类分带、网格与刻度。
 * 折线 / 面积 / 散点 / 柱状 / 直方 / 雷达 等类型都从这里取几何与轴样式，
 * 类型文件只写自己的数据形状。
 */

export interface ValueScale {
  min: number;
  max: number;
  step: number;
  ticks: number[];
}

/** 轴样式：底色与字号来自主题与设计度量，图表不自带色值。 */
export interface AxisStyle {
  font: FontPair;
  /** 网格线与轴线的基色（透明度由本模块统一施加） */
  line: string;
  /** 刻度文字基色 */
  ink: string;
  labelSize: number;
}

/** 数值刻度：步长取整到 1 / 2 / 5 × 10ⁿ，刻度落在好看的整数上。 */
export function niceScale(min: number, max: number, target = 5): ValueScale {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] };
  }
  if (min === max) {
    max = min + Math.abs(min || 1);
  }
  if (min > max) {
    [min, max] = [max, min];
  }
  const rough = (max - min) / Math.max(1, target);
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / magnitude;
  const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
  const niceMin = Math.floor(min / step) * step;
  const niceMax = Math.ceil(max / step) * step;

  const ticks: number[] = [];
  for (let i = 0; i <= Math.round((niceMax - niceMin) / step); i += 1) {
    ticks.push(Math.round((niceMin + i * step) / step) * step);
  }
  return { min: niceMin, max: niceMax, step, ticks };
}

/** 绘图区：左让纵轴刻度值，下让横轴刻度标签。 */
export function plotFrame(area: Rect, valueLabelWidth: number, categoryLabelHeight: number): Rect {
  return {
    x: area.x + valueLabelWidth,
    y: area.y,
    width: Math.max(40, area.width - valueLabelWidth),
    height: Math.max(40, area.height - categoryLabelHeight),
  };
}

/** 纵轴网格线与刻度值：只画横线，竖向留白给数据。 */
export function renderValueAxis(scale: ValueScale, plot: Rect, style: AxisStyle): string {
  const parts: string[] = [];
  const span = scale.max - scale.min || 1;
  for (const tick of scale.ticks) {
    const y = plot.y + plot.height * (1 - (tick - scale.min) / span);
    parts.push(
      renderLine({
        x1: plot.x,
        y1: y,
        x2: plot.x + plot.width,
        y2: y,
        color: style.line,
        strokeWidth: 1,
        opacity: 0.1,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: plot.x - 8,
        y: y + style.labelSize * 0.35,
        fontSize: style.labelSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'end',
        opacity: 0.62,
      }),
    );
  }
  return parts.join('');
}

/** 横轴：基线 + 刻度标签。 */
export function renderCategoryAxis(
  centers: number[],
  labels: string[],
  plot: Rect,
  style: AxisStyle,
): string {
  const parts: string[] = [
    renderLine({
      x1: plot.x,
      y1: plot.y + plot.height,
      x2: plot.x + plot.width,
      y2: plot.y + plot.height,
      color: style.line,
      strokeWidth: 1,
      opacity: 0.32,
    }),
  ];
  labels.forEach((label, index) => {
    const x = centers[index];
    if (x === undefined) return;
    parts.push(
      renderTextBlock({
        lines: [label],
        x,
        y: plot.y + plot.height + style.labelSize * 1.5,
        fontSize: style.labelSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'middle',
        opacity: 0.78,
      }),
    );
  });
  return parts.join('');
}

/** 横向图：数值轴在下，刻度值贴底。 */
export function renderBottomAxis(scale: ValueScale, plot: Rect, style: AxisStyle): string {
  const span = scale.max - scale.min || 1;
  return renderBottomTicks(
    scale.ticks.map((tick) => ({ value: tick, x: plot.x + plot.width * ((tick - scale.min) / span) })),
    plot,
    style,
  );
}

/** 横向图：按给定刻度位置画网格与刻度值。 */
export function renderBottomTicks(
  ticks: { value: number; x: number }[],
  plot: Rect,
  style: AxisStyle,
): string {
  const parts: string[] = [];
  for (const tick of ticks) {
    const x = tick.x;
    parts.push(
      renderLine({
        x1: x,
        y1: plot.y,
        x2: x,
        y2: plot.y + plot.height,
        color: style.line,
        strokeWidth: 1,
        opacity: 0.1,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick.value)],
        x,
        y: plot.y + plot.height + style.labelSize * 1.5,
        fontSize: style.labelSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'middle',
        opacity: 0.62,
      }),
    );
  }
  return parts.join('');
}

/** 横向图：行块整体在绘图区里居中。 */
export function centeredRowTop(plot: Rect, count: number, rowHeight: number): number {
  const block = rowHeight * count;
  return plot.y + Math.max(0, (plot.height - block) / 2);
}

/** 横向图：分类名贴在绘图区左侧，右对齐。 */
export function renderRowAxis(
  rows: { y: number; label: string }[],
  plot: Rect,
  style: AxisStyle,
): string {
  return rows
    .map((row) =>
      renderTextBlock({
        lines: [row.label],
        x: plot.x - 8,
        y: row.y + style.labelSize * 0.35,
        fontSize: style.labelSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'end',
        opacity: 0.78,
      }),
    )
    .join('');
}

/** 刻度值的显示：整数不带小数点，小数最多两位。 */
export function formatTick(value: number): string {
  if (Math.abs(value) >= 1000) return `${Math.round(value / 100) / 10}k`;
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

/** 轴系图表的默认刻度字号。 */
export const AXIS_LABEL_SIZE = FONT.axisLabel;
