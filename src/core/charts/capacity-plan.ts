import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 容量规划：当前用量与目标容量对照。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const labelWidth = 130;
  const plot = { x: ctx.area.x + labelWidth, y: ctx.area.y, width: ctx.area.width - labelWidth - 70, height: ctx.area.height };
  const rowHeight = Math.min(56, plot.height / items.length);
  const top = plot.y + (plot.height - rowHeight * items.length) / 2;
  const max = Math.max(...items.map((item) => Math.max(item.value ?? 0, item.secondary ?? 0)), 1);
  const parts: string[] = [];

  items.forEach((item, index) => {
    const current = item.value ?? 0;
    const target = item.secondary ?? current;
    const family = familyOf(ctx.color(index % 6));
    const y = top + index * rowHeight;
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: plot.x - 12,
        y: y + 26,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
      }),
      renderSurface({
        path: shapePath('rect', plot.width, 12, options.seed + index, options.isHandDrawn, 4),
        x: plot.x,
        y: y + 10,
        fill: DIAGRAM.emptyCell,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(3, (plot.width * current) / max), 12, options.seed + index, options.isHandDrawn, 4),
        x: plot.x,
        y: y + 10,
        fill: family.accent,
        opacity: 0.9,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(3, (plot.width * target) / max), 12, options.seed + index, options.isHandDrawn, 4),
        x: plot.x,
        y: y + 28,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [`${current} / ${target}`],
        x: plot.x + plot.width + 8,
        y: y + 26,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const capacityPlanDefinition: ChartDefinition<'CapacityPlan'> = {
  type: 'CapacityPlan',
  name: '容量规划图',
  use: '资源容量、扩容计划、当前与目标对照',
  fields: 'items 的 label 为资源项、value 为当前用量、secondary 为目标容量',
  dataShape: 'items',
  render,
};
