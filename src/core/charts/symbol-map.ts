import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 符号地图：区域 × 类目格子里放符号，透明度随数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const regions = [...new Set(items.map((item) => item.group?.trim() || '区域'))];
  const categories = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, regions.length, 56), regions.length, categories.length, 104, 40);
  const cellOf = new Map<string, { value: number; fragment?: string }>();
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  for (const item of items) {
    cellOf.set(`${item.group?.trim() || '区域'}|${item.label.trim()}`, {
      value: item.value ?? 0,
      fragment: symbolFor(item.label, item.description),
    });
  }

  const parts: string[] = [
    renderColumnLabels(categories, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(regions, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  regions.forEach((region, row) => {
    categories.forEach((category, column) => {
      const cell = cellOf.get(`${region}|${category}`);
      if (!cell) return;
      const box = cellRect(grid, row, column);
      const size = Math.min(box.width, box.height) * 0.52;
      const color = familyOf(ctx.color(column % 6)).accent;
      if (cell.fragment) {
        parts.push(
          renderSymbol({
            x: box.x + box.width / 2 - size / 2,
            y: box.y + box.height / 2 - size / 2,
            size,
            fragment: cell.fragment,
            color,
            opacity: 0.35 + (cell.value / max) * 0.65,
          }),
        );
      }
      parts.push(
        renderTextBlock({
          lines: [`${cell.value}`],
          x: box.x + box.width / 2,
          y: box.y + box.height - 6,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const symbolMapDefinition: ChartDefinition<'SymbolMap'> = {
  type: 'SymbolMap',
  name: '符号地图',
  use: '区域 × 类目的符号矩阵、业态分布、设施覆盖',
  fields: 'items 的 group 为区域、label 为类目（决定符号）、value 为强度；description 可指定 lucide 图标名',
  dataShape: 'items',
  render,
};
