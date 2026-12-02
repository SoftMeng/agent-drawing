import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 资产配置：单条堆叠横条 + 图例清单。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const total = items.reduce((sum, item) => sum + Math.max(0, item.value ?? 0), 0) || 1;
  const barY = ctx.area.y + 40;
  const barHeight = 56;
  const parts: string[] = [];
  let cursor = ctx.area.x;

  items.forEach((item, index) => {
    const width = (Math.max(0, item.value ?? 0) / total) * ctx.area.width;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderSurface({
        path: shapePath('rect', width, barHeight, options.seed + index, options.isHandDrawn, 0),
        x: cursor,
        y: barY,
        fill: color,
        opacity: 0.88,
      }),
      renderTextBlock({
        lines: [`${Math.round((item.value ?? 0) * 10) / 10}%`],
        x: cursor + width / 2,
        y: barY + barHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.markInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
    cursor += width;
  });

  // 图例：名称 + 占比
  const legendTop = barY + barHeight + 28;
  const columnWidth = ctx.area.width / Math.min(items.length, 4);
  items.forEach((item, index) => {
    const column = index % 4;
    const row = Math.floor(index / 4);
    const x = ctx.area.x + column * columnWidth;
    const y = legendTop + row * 30;
    parts.push(
      renderSurface({
        path: shapePath('rect', 12, 12, options.seed + index, options.isHandDrawn, 3),
        x,
        y: y - 10,
        fill: familyOf(ctx.color(index % 6)).accent,
        opacity: 0.88,
      }),
      renderTextBlock({
        lines: [item.label],
        x: x + 20,
        y,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const portfolioAllocationDefinition: ChartDefinition<'PortfolioAllocation'> = {
  type: 'PortfolioAllocation',
  name: '资产配置图',
  use: '组合权重、资本分配、预算占比',
  fields: 'items 的 label 为资产名、value 为占比（任意同量纲）',
  dataShape: 'items',
  render,
};
