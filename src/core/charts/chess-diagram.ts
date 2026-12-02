import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 坐标解析：如 "e4" → 列 4、行 3（0 基）。 */
function parseCell(coordinate: string, rows: number): { column: number; row: number } | undefined {
  const match = coordinate.trim().match(/^([a-hA-H])([1-8])$/);
  if (!match) return undefined;
  const column = match[1]!.toLowerCase().charCodeAt(0) - 97;
  const row = rows - Number(match[2]!);
  return { column, row };
}

/** 国际象棋局面：8×8 棋盘 + FEN 式棋子字母（大写白方、小写黑方）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const rows = 8;
  const columns = 8;
  const board = Math.min(ctx.area.width * 0.66, ctx.area.height * 0.84);
  const cell = board / columns;
  const originX = ctx.area.x + (ctx.area.width - board) / 2 - 18;
  const originY = ctx.area.y + (ctx.area.height - board) / 2 - 6;
  const parts: string[] = [ctx.title()];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      parts.push(
        renderSurface({
          path: shapePath('rect', cell, cell, options.seed + row * columns + column, options.isHandDrawn, 2),
          x: originX + cell * column,
          y: originY + cell * row,
          fill: (row + column) % 2 === 0 ? DIAGRAM.cardFill : DIAGRAM.emptyCell,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.5,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [`${rows - row}`],
        x: originX - 12,
        y: originY + cell * (row + 0.5) + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
      renderTextBlock({
        lines: [String.fromCharCode(97 + row)],
        x: originX + cell * (row + 0.5),
        y: originY + board + 20,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  }

  for (const item of data.items) {
    const position = parseCell(item.label, rows);
    if (!position) continue;
    const piece = item.description?.trim() ?? '';
    const white = piece === piece.toUpperCase() && /[A-Z]/.test(piece);
    const color = white ? familyOf(ctx.color(0)).accent : familyOf(ctx.color(3)).accent;
    parts.push(
      renderTextBlock({
        lines: [piece.slice(0, 1)],
        x: originX + cell * (position.column + 0.5),
        y: originY + cell * (position.row + 0.5) + FONT.badge * 0.36,
        fontSize: FONT.badge,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'middle',
        weight: 700,
      }),
    );
  }

  return parts.join('');
}

export const chessDiagramDefinition: ChartDefinition<'ChessDiagram'> = {
  type: 'ChessDiagram',
  name: '国际象棋局面图',
  use: '棋局讲解、开局复盘、教程示意',
  fields: 'items 的 label 为格子坐标（a1~h8）、description 为棋子字母（大写白方小写黑方）',
  dataShape: 'items',
  render,
};
