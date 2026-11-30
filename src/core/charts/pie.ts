import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import { ringFrame } from './ring-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 饼图：实心扇形，标签与占比放在图形外侧。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => (typeof item.value === 'number' ? item.value : 1));
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const frame = ringFrame(ctx.area, items.length);
  const labelRadius = frame.rOuter + FONT.axisLabel * 2.4;

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const sector = frame.sectors[index]!;
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: frame.rOuter,
        rInner: 0,
        startAngle: sector.start,
        endAngle: sector.end,
        fill: ctx.color(index % 5),
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );

    const angle = ((sector.start + sector.end) / 2) * (Math.PI / 180);
    const x = frame.cx + Math.cos(angle) * labelRadius;
    const y = frame.cy + Math.sin(angle) * labelRadius;
    const anchor = Math.abs(Math.cos(angle)) < 0.25 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';
    parts.push(
      renderTextBlock({
        lines: [`${item.label} ${Math.round((values[index]! / total) * 100)}%`],
        x,
        y: y + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor,
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const pieDefinition: ChartDefinition<'Pie'> = {
  type: 'Pie',
  name: '饼图',
  use: '少量分类的占比构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
