import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 性能预算：实耗条 + 预算刻度线，超预算即告警。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const labelWidth = 130;
  const plot = { x: ctx.area.x + labelWidth, y: ctx.area.y, width: ctx.area.width - labelWidth - 80, height: ctx.area.height };
  const rowHeight = Math.min(52, plot.height / items.length);
  const top = plot.y + (plot.height - rowHeight * items.length) / 2;
  const max = Math.max(...items.map((item) => Math.max(item.value ?? 0, item.secondary ?? 0)), 1);
  const parts: string[] = [];

  items.forEach((item, index) => {
    const actual = item.value ?? 0;
    const budget = item.secondary ?? actual;
    const over = actual > budget;
    const family = familyOf(ctx.color(over ? 0 : 2));
    const y = top + index * rowHeight + rowHeight / 2 - 9;
    const budgetX = plot.x + (plot.width * budget) / max;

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
        path: shapePath('rect', plot.width, 16, options.seed + index, options.isHandDrawn, 4),
        x: plot.x,
        y,
        fill: DIAGRAM.emptyCell,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(3, (plot.width * actual) / max), 16, options.seed + index, options.isHandDrawn, 4),
        x: plot.x,
        y,
        fill: family.accent,
        opacity: 0.9,
      }),
      renderLine({
        x1: budgetX,
        y1: y - 5,
        x2: budgetX,
        y2: y + 21,
        color: DIAGRAM.zoneInk,
        strokeWidth: 1.6,
      }),
      renderTextBlock({
        lines: [`${actual} / ${budget}`],
        x: plot.x + plot.width + 8,
        y: y + 13,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: over ? family.accent : DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: over ? 700 : 400,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const perfBudgetDefinition: ChartDefinition<'PerfBudget'> = {
  type: 'PerfBudget',
  name: '性能预算图',
  use: '接口耗时预算、超预算告警、容量基线',
  fields: 'items 的 label 为接口、value 为实际耗时、secondary 为预算耗时',
  dataShape: 'items',
  render,
};
