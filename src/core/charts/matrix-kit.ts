import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderTextBlock } from '../text/render.js';
import { normalize, tint } from '../util/color.js';

/**
 * 矩阵族的共用件：网格几何、行列标题、单元格着色。
 * 马赛克 / 同期群 / 列联 / 热力表格 / 气泡矩阵都从这里取网格与着色。
 */

/** 网格几何：行列的原点与跨度。 */
export interface GridGeometry {
  originX: number;
  originY: number;
  cellWidth: number;
  cellHeight: number;
}

export function gridGeometry(area: Rect, rows: number, columns: number, headerWidth: number, headerHeight: number): GridGeometry {
  return {
    originX: area.x + headerWidth,
    originY: area.y + headerHeight,
    cellWidth: (area.width - headerWidth) / Math.max(1, columns),
    cellHeight: (area.height - headerHeight) / Math.max(1, rows),
  };
}

/** 单元格矩形。 */
export function cellRect(grid: GridGeometry, row: number, column: number): Rect {
  return {
    x: grid.originX + grid.cellWidth * column,
    y: grid.originY + grid.cellHeight * row,
    width: grid.cellWidth,
    height: grid.cellHeight,
  };
}

export interface LabelStyle {
  font: FontPair;
  ink: string;
  fontSize: number;
}

/** 列标题：一行，居中在每列上方。 */
export function renderColumnLabels(labels: string[], grid: GridGeometry, style: LabelStyle): string {
  return labels
    .map((label, column) =>
      renderTextBlock({
        lines: [label],
        x: grid.originX + grid.cellWidth * (column + 0.5),
        y: grid.originY - style.fontSize * 0.6,
        fontSize: style.fontSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'middle',
        weight: 600,
        opacity: 0.85,
      }),
    )
    .join('');
}

/** 行标题：一列，右对齐在每行左侧。 */
export function renderRowLabels(labels: string[], grid: GridGeometry, style: LabelStyle): string {
  return labels
    .map((label, row) =>
      renderTextBlock({
        lines: [label],
        x: grid.originX - 10,
        y: grid.originY + grid.cellHeight * (row + 0.5) + style.fontSize * 0.34,
        fontSize: style.fontSize,
        fontFamily: style.font.latin,
        fontFamilyCjk: style.font.cjk,
        fill: style.ink,
        anchor: 'end',
        weight: 500,
        opacity: 0.85,
      }),
    )
    .join('');
}

/** 数值 → 颜色：value 越大越深。基色先归一到饱和端，否则浅色相的色阶几乎看不出深浅。 */
export function sequentialFill(base: string, value: number, max: number): string {
  const strength = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return tint(normalize(base, 0.45, 0.72), 0.88 - strength * 0.76);
}

/** 数值 → 颜色：负值偏冷、正值偏暖，绝对值越大越深。 */
export function divergingFill(warm: string, cold: string, value: number, max: number): string {
  const strength = max > 0 ? Math.max(0, Math.min(1, Math.abs(value) / max)) : 0;
  const base = value >= 0 ? warm : cold;
  return tint(base, 0.88 - strength * 0.78);
}
