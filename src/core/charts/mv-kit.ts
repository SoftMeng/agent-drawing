import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 多变量族共用件：平行坐标的维度轴、维度取值映射、竖轴绘制。
 * 平行坐标 / 平行集 / 字形图 / 安德鲁斯曲线都从这里取轴几何。
 */

export interface MvAxis {
  /** 轴所在的横坐标 */
  x: number;
  label: string;
  min: number;
  max: number;
}

/** 维度轴：n 个维度在绘图区里均分。 */
export function parallelAxes(area: Rect, labels: string[], mins: number[], maxs: number[]): MvAxis[] {
  const step = labels.length > 1 ? area.width / (labels.length - 1) : 0;
  return labels.map((label, index) => ({
    x: area.x + step * index,
    label,
    min: mins[index] ?? 0,
    max: maxs[index] ?? 1,
  }));
}

/** 一行取值映射到各轴上的点。 */
export function axisPoints(axes: MvAxis[], values: number[], top: number, height: number): { x: number; y: number }[] {
  return axes.map((axis, index) => {
    const value = values[index] ?? axis.min;
    const span = axis.max - axis.min || 1;
    const ratio = Math.max(0, Math.min(1, (value - axis.min) / span));
    return { x: axis.x, y: top + height * (1 - ratio) };
  });
}

export interface MvAxisStyle {
  font: FontPair;
  ink: string;
  line: string;
}

/** 竖轴：轴线 + 上下端取值标签 + 维度名。 */
export function renderMvAxes(axes: MvAxis[], top: number, height: number, style: MvAxisStyle): string {
  return axes
    .map((axis) => {
      const parts = [
        renderLine({
          x1: axis.x,
          y1: top,
          x2: axis.x,
          y2: top + height,
          color: style.line,
          strokeWidth: 1,
          opacity: 0.45,
        }),
        renderTextBlock({
          lines: [axis.label],
          x: axis.x,
          y: top - 14,
          fontSize: FONT.archGroupTitle,
          fontFamily: style.font.latin,
          fontFamilyCjk: style.font.cjk,
          fill: style.ink,
          anchor: 'middle',
          weight: 600,
        }),
        renderTextBlock({
          lines: [`${formatValue(axis.max)}`],
          x: axis.x,
          y: top - 2,
          fontSize: FONT.axisLabel,
          fontFamily: style.font.latin,
          fontFamilyCjk: style.font.cjk,
          fill: style.line,
          anchor: 'middle',
        }),
        renderTextBlock({
          lines: [`${formatValue(axis.min)}`],
          x: axis.x,
          y: top + height + 12,
          fontSize: FONT.axisLabel,
          fontFamily: style.font.latin,
          fontFamilyCjk: style.font.cjk,
          fill: style.line,
          anchor: 'middle',
        }),
      ];
      return parts.join('');
    })
    .join('');
}

/** 取值文本：整数不带小数点。 */
export function formatValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

/** 维度取值范围。 */
export function columnRange(rows: string[][], column: number): { min: number; max: number } {
  const values = rows
    .map((row) => Number(row[column]))
    .filter((value) => Number.isFinite(value));
  if (values.length === 0) return { min: 0, max: 1 };
  return { min: Math.min(...values), max: Math.max(...values) };
}

/** 维度轴的横向留白：首尾轴各留半格。 */
export function axisSidePadding(area: Rect, axisCount: number): number {
  return Math.min(SPACE.xl * 2, area.width / Math.max(2, axisCount) / 2);
}
