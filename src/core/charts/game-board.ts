import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderDot } from '../primitives/mark.js';
import { renderLegend } from './legend-kit.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 坐标解析：如 "e4" → 列 4、行 3（0 基）。 */
function parseCell(coordinate: string, columns: number, rows: number): { column: number; row: number } | undefined {
  const match = coordinate.trim().match(/^([a-zA-Z])(\d+)$/);
  if (!match) return undefined;
  const column = match[1]!.toLowerCase().charCodeAt(0) - 97;
  const row = rows - Number(match[2]!);
  if (column < 0 || column >= columns || row < 0 || row >= rows) return undefined;
  return { column, row };
}

/** 通用棋盘：交替色格 + 数据点当棋子，按阵营着色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const columns = Math.max(4, Math.min(14, Number(data.title.match(/(\d+)/)?.[1] ?? 0) || 9));
  const rows = columns;
  const stones = data.items.filter((item) => parseCell(item.label, columns, rows));
  const groups = [...new Set(stones.map((item) => item.description?.trim() || '棋子'))];
  const colorOf = new Map(groups.map((group, index) => [group, familyOf(ctx.color(index)).accent]));
  const legendH = groups.length > 1 ? 34 : 0;
  const board = Math.min(ctx.area.width * 0.7, (ctx.area.height - legendH) * 0.86);
  const cell = board / columns;
  const originX = ctx.area.x + (ctx.area.width - board) / 2;
  const originY = ctx.area.y + (ctx.area.height - legendH - board) / 2;
  const parts: string[] = [ctx.title()];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      parts.push(
        renderSurface({
          path: shapePath('rect', cell, cell, options.seed + row * columns + column, options.isHandDrawn, 3),
          x: originX + cell * column,
          y: originY + cell * row,
          fill: (row + column) % 2 === 0 ? DIAGRAM.emptyCell : DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.6,
        }),
      );
    }
  }

  for (const item of data.items) {
    const cellPosition = parseCell(item.label, columns, rows);
    if (!cellPosition) continue;
    parts.push(
      renderDot({
        cx: originX + cell * (cellPosition.column + 0.5),
        cy: originY + cell * (cellPosition.row + 0.5),
        r: cell * 0.32,
        fill: colorOf.get(item.description?.trim() || '棋子')!,
        stroke: DIAGRAM.cardFill,
        strokeWidth: 1.4,
      }),
    );
  }

  if (legendH > 0) {
    const fontSize = FONT.archItemMin;
    const totalWidth = groups.reduce((sum, group) => sum + 16 + ctx.metrics.width(group, fontSize) + SPACE.xl, -SPACE.xl);
    parts.push(
      renderLegend(
        groups.map((group) => ({ label: group, color: colorOf.get(group)! })),
        {
          x: originX + (board - totalWidth) / 2,
          y: originY + board + 30,
          font: options.font,
          ink: DIAGRAM.groupInk,
          fontSize,
          metrics: ctx.metrics,
        },
      ),
    );
  }

  return parts.join('');
}

export const gameBoardDefinition: ChartDefinition<'GameBoard'> = {
  type: 'GameBoard',
  name: '棋盘图',
  use: '棋局复盘、格子布局、网格占位示意',
  fields: 'items 的 label 为格子坐标（如 e4）、description 为棋子阵营（同色）',
  dataShape: 'items',
  render,
};
