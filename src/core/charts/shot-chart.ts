import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderArc, renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 射门图：半场落点，命中实心、未中空心，点大小随分值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const courtWidth = Math.min(ctx.area.width * 0.72, (ctx.area.height - 48) * 1.5);
  const courtHeight = courtWidth / 1.5;
  const courtX = ctx.area.x + (ctx.area.width - courtWidth) / 2;
  const courtY = ctx.area.y + (ctx.area.height - courtHeight) / 2;
  const make = familyOf(ctx.color(3)).accent;
  const miss = familyOf(ctx.color(4)).accent;
  const parts: string[] = [ctx.title()];

  // 底线、罚球区弧与三分弧
  parts.push(
    renderLine({ x1: courtX, y1: courtY + courtHeight, x2: courtX + courtWidth, y2: courtY + courtHeight, color: DIAGRAM.connector, strokeWidth: 1.2 }),
    renderArc({ cx: courtX + courtWidth / 2, cy: courtY + courtHeight * 0.32, rx: courtWidth * 0.26, ry: courtWidth * 0.26, startAngle: 180, endAngle: 360, color: DIAGRAM.connector, strokeWidth: 1.2 }),
    renderArc({ cx: courtX + courtWidth / 2, cy: courtY + courtHeight, rx: courtWidth * 0.44, ry: courtWidth * 0.44, startAngle: 180, endAngle: 360, color: DIAGRAM.connector, strokeWidth: 1.2 }),
  );

  let makes = 0;
  items.forEach((item, index) => {
    const x = courtX + courtWidth * Math.min(1, Math.max(0, item.value! / 100));
    const y = courtY + courtHeight * Math.min(1, Math.max(0, item.secondary! / 100));
    const text = item.description?.trim() ?? '';
    const scored = !/未中|不中|miss|偏出/i.test(text);
    const points = /3|三分|three/i.test(text) ? 3 : 2;
    if (scored) makes += 1;
    parts.push(
      renderDot({
        cx: x,
        cy: y,
        r: 5 + points * 2.4,
        fill: scored ? make : DIAGRAM.cardFill,
        stroke: scored ? make : miss,
        strokeWidth: 1.6,
        opacity: 0.85,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [`${makes} / ${items.length} 命中`],
      x: ctx.area.x + ctx.area.width - SPACE.sm,
      y: ctx.area.y + 16,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const shotChartDefinition: ChartDefinition<'ShotChart'> = {
  type: 'ShotChart',
  name: '投篮落点图',
  use: '射门与投篮分布、命中热区、战术复盘',
  fields: 'items 的 value 为横向落位（0~100）、secondary 为纵向落位（0~100）、description 为结果（命中 / 三分）',
  dataShape: 'items',
  render,
};
