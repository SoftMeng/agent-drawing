import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 发运矩阵：起运地 × 目的地的运量格，附行列合计。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const origins = [...new Set(items.map((item) => item.group?.trim() || '起运地'))];
  const destinations = [...new Set(items.map((item) => item.label.trim()))];
  const columns = destinations.length + 1;
  const grid = gridGeometry(gridArea(ctx.area, origins.length, 52), origins.length, columns, 110, 40);
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '起运地'}|${item.label.trim()}`, item.value ?? 0);
  }
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const parts: string[] = [
    renderColumnLabels([...destinations, '合计'], grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(origins, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  origins.forEach((origin, row) => {
    let rowTotal = 0;
    destinations.forEach((destination, column) => {
      const value = valueOf.get(`${origin}|${destination}`);
      if (value === undefined) return;
      rowTotal += value;
      const cell = cellRect(grid, row, column);
      const fill = sequentialFill(ctx.color(4), value, max);
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width - 4, cell.height - 4, options.seed + row + column, options.isHandDrawn, 4),
          x: cell.x + 2,
          y: cell.y + 2,
          fill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.8,
        }),
        renderTextBlock({
          lines: [`${value}`],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(fill),
          anchor: 'middle',
        }),
      );
    });

    const totalCell = cellRect(grid, row, destinations.length);
    parts.push(
      renderTextBlock({
        lines: [`${rowTotal}`],
        x: totalCell.x + totalCell.width / 2,
        y: totalCell.y + totalCell.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const shippingMatrixDefinition: ChartDefinition<'ShippingMatrix'> = {
  type: 'ShippingMatrix',
  name: '发运矩阵',
  use: '起运地到目的地的运量分布、流向平衡分析',
  fields: 'items 的 group 为起运地、label 为目的地、value 为运量',
  dataShape: 'items',
  render,
};
