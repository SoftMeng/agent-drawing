import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 错误预算：每项服务剩余预算条。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const labelWidth = 130;
  const plot = { x: ctx.area.x + labelWidth, y: ctx.area.y, width: ctx.area.width - labelWidth - 70, height: ctx.area.height };
  const rowHeight = Math.min(46, plot.height / items.length);
  const top = plot.y + (plot.height - rowHeight * items.length) / 2;
  const parts: string[] = [];

  items.forEach((item, index) => {
    const budget = Math.max(0, Math.min(100, item.value ?? 0));
    const y = top + index * rowHeight + rowHeight / 2 - 9;
    const family = familyOf(ctx.color(index % 6));
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: plot.x - 12,
        y: y + 14,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
      }),
      renderSurface({
        path: shapePath('rect', plot.width, 18, options.seed + index, options.isHandDrawn, 5),
        x: plot.x,
        y,
        fill: DIAGRAM.emptyCell,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(3, (plot.width * budget) / 100), 18, options.seed + index, options.isHandDrawn, 5),
        x: plot.x,
        y,
        fill: budget < 30 ? family.accent : family.fill,
        stroke: budget < 30 ? 'none' : family.stroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [`${Math.round(budget)}%`],
        x: plot.x + plot.width + 8,
        y: y + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: budget < 30 ? family.accent : DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: budget < 30 ? 700 : 400,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const errorBudgetDefinition: ChartDefinition<'ErrorBudget'> = {
  type: 'ErrorBudget',
  name: '错误预算图',
  use: '稳定性预算、剩余可用故障额度、服务降级评估',
  fields: 'items 的 label 为服务、value 为剩余预算（0~100）',
  dataShape: 'items',
  render,
};
