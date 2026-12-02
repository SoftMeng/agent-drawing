import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 库存热力图：仓库 × SKU 的库存深度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const warehouses = [...new Set(items.map((item) => item.group?.trim() || '仓库'))];
  const skus = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, warehouses.length, 52), warehouses.length, skus.length, 104, 40);
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '仓库'}|${item.label.trim()}`, item.value ?? 0);
  }
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);

  const parts: string[] = [
    renderColumnLabels(skus, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(warehouses, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  warehouses.forEach((warehouse, row) => {
    skus.forEach((sku, column) => {
      const value = valueOf.get(`${warehouse}|${sku}`);
      if (value === undefined) return;
      const cell = cellRect(grid, row, column);
      const fill = sequentialFill(ctx.color(0), value, max);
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
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const inventoryHeatmapDefinition: ChartDefinition<'InventoryHeatmap'> = {
  type: 'InventoryHeatmap',
  name: '库存热力图',
  use: '多仓库存分布、滞销与缺货排查、调拨决策',
  fields: 'items 的 group 为仓库、label 为 SKU、value 为库存量',
  dataShape: 'items',
  render,
};
