import type { ChartContext, ChartDefinition } from './definition.js';
import { gridGeometry, cellRect } from './matrix-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { boundedArea } from './process-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 决策表：条件列 + 末列决策。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length === 0 || table.rows.length === 0) return '';

  const columns = table.headers.length;
  const grid = gridGeometry(boundedArea(ctx.area, table.rows.length * 68), table.rows.length, columns, 0, 40);
  const family = familyOf(ctx.color(0));
  const parts: string[] = [];

  table.headers.forEach((header, column) => {
    const isDecision = column === columns - 1;
    const x = grid.originX + grid.cellWidth * column;
    parts.push(
      renderTextBlock({
        lines: [truncateText(header, grid.cellWidth - SPACE.md, FONT.archGroupTitle)],
        x: x + SPACE.md,
        y: grid.originY - 12,
        fontSize: FONT.archGroupTitle,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: isDecision ? family.accent : DIAGRAM.groupInk,
        anchor: 'start',
        weight: 700,
      }),
    );
  });

  table.rows.forEach((row, rowIndex) => {
    row.forEach((value, column) => {
      const cell = cellRect(grid, rowIndex, column);
      const isDecision = column === columns - 1;
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width - 6, cell.height - 6, options.seed + rowIndex + column, options.isHandDrawn, 6),
          x: cell.x + 3,
          y: cell.y + 3,
          fill: isDecision ? family.fill : DIAGRAM.cardFill,
          stroke: isDecision ? family.stroke : DIAGRAM.cardStroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [truncateText(value, cell.width - SPACE.md * 2, FONT.archItem)],
          x: cell.x + SPACE.md,
          y: cell.y + cell.height / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
          weight: isDecision ? 600 : 400,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const decisionTableDefinition: ChartDefinition<'DecisionTable'> = {
  type: 'DecisionTable',
  name: '决策表',
  use: '业务规则、条件组合与处置、审核判定',
  fields: 'tableData 的 headers 为条件列（末列为决策），rows 为条件组合',
  dataShape: 'table',
  render,
};
