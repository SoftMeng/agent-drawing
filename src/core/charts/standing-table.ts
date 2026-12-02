import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 积分榜：表头 + 名次列，前三名行底着色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.rows.length === 0) return '';

  const headers = ['名次', ...table.headers];
  const columns = headers.length;
  const rowHeight = Math.min(46, (ctx.area.height - 56) / (table.rows.length + 1));
  const tableWidth = ctx.area.width;
  const columnWidth = tableWidth / columns;
  const top = ctx.area.y + 12;
  const parts: string[] = [ctx.title()];

  headers.forEach((header, column) => {
    parts.push(
      renderTextBlock({
        lines: [header],
        x: columnWidth * (column + 0.5),
        y: top + rowHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  table.rows.forEach((row, rowIndex) => {
    const y = top + rowHeight * (rowIndex + 1);
    const medal = rowIndex < 3 ? familyOf(ctx.color(rowIndex)).accent : undefined;
    if (medal) {
      parts.push(
        renderSurface({
          path: shapePath('rect', tableWidth, rowHeight, options.seed + rowIndex, options.isHandDrawn, 6),
          x: ctx.area.x,
          y,
          fill: medal,
          opacity: 0.1,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [`${rowIndex + 1}`],
        x: columnWidth * 0.5,
        y: y + rowHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: medal ?? DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
    row.forEach((cell, column) => {
      parts.push(
        renderTextBlock({
          lines: [String(cell).slice(0, 14)],
          x: columnWidth * (column + 1.5),
          y: y + rowHeight / 2 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return parts.join('');
}

export const standingTableDefinition: ChartDefinition<'StandingTable'> = {
  type: 'StandingTable',
  name: '积分榜',
  use: '联赛积分榜、竞赛排名、考核排名表',
  fields: 'tableData 的 headers 为积分榜列、rows 为队伍行，按名次排列',
  dataShape: 'table',
  render,
};
