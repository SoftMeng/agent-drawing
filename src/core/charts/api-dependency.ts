import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 接口依赖矩阵：消费方 × 提供方，格内为调用次数。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const providers = [...new Set(items.map((item) => item.group?.trim() || '提供方'))];
  const consumers = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, consumers.length, 56), consumers.length, providers.length, 120, 40);
  const countOf = new Map<string, number>();
  for (const item of items) {
    const key = `${item.label.trim()}|${item.group?.trim() || '提供方'}`;
    countOf.set(key, (countOf.get(key) ?? 0) + (item.value ?? 1));
  }
  const max = Math.max(...countOf.values(), 1);
  const parts: string[] = [
    renderColumnLabels(providers, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archGroupTitle }),
    renderRowLabels(consumers, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  consumers.forEach((consumer, row) => {
    providers.forEach((provider, column) => {
      const count = countOf.get(`${consumer}|${provider}`);
      if (!count) return;
      const cell = cellRect(grid, row, column);
      const fill = sequentialFill(ctx.color(1), count, max);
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
          lines: [`${count}`],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(fill),
          anchor: 'middle',
          weight: 600,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const apiDependencyDefinition: ChartDefinition<'ApiDependency'> = {
  type: 'ApiDependency',
  name: '接口依赖矩阵',
  use: '服务间调用、接口耦合、依赖热度',
  fields: 'items 的 group 为提供方、label 为消费方、value 为调用次数',
  dataShape: 'items',
  render,
};
