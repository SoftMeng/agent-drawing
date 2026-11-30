import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { ringFrame } from './ring-kit.js';
import { FONT } from '../design/tokens.js';

/** 甜甜圈图：环形扇段，中心留白放总量。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => (typeof item.value === 'number' ? item.value : 1));
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const frame = ringFrame(ctx.area, items.length, { innerRatio: 0.58 });

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const sector = frame.sectors[index]!;
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: frame.rOuter,
        rInner: frame.rInner,
        startAngle: sector.start,
        endAngle: sector.end,
        fill: ctx.color(index % 5),
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [String(Math.round(total))],
      x: frame.cx,
      y: frame.cy - 4,
      fontSize: 34,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.primaryColor,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: ['合计'],
      x: frame.cx,
      y: frame.cy + 26,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'middle',
    }),
  );

  return parts.join('');
}

export const donutDefinition: ChartDefinition<'Donut'> = {
  type: 'Donut',
  name: '甜甜圈图',
  use: '占比构成且要看总量',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
