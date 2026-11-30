import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { ringFrame } from './ring-kit.js';
import { FONT } from '../design/tokens.js';

/** 花瓣图：每个分类一片花瓣，长度随数值变化。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length < 3) return '';

  const { theme, font } = options;
  const values = items.map((item) => (typeof item.value === 'number' ? item.value : 0));
  const maxValue = Math.max(...values, 0) || 1;
  const frame = ringFrame(ctx.area, items.length, { padding: 40 });
  const petalLength = Math.min(ctx.area.width, ctx.area.height) * 0.5;

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const angle = frame.angles[index]! * (Math.PI / 180);
    const length = petalLength * (0.45 + 0.55 * Math.sqrt(Math.max(0, values[index]!) / maxValue));
    const x = frame.cx + Math.cos(angle) * length;
    const y = frame.cy + Math.sin(angle) * length;

    parts.push(
      renderDot({
        cx: x,
        cy: y,
        r: Math.max(12, petalLength * 0.24),
        fill: ctx.color(index % 5),
        opacity: 0.42,
      }),
    );
    parts.push(
      renderDot({
        cx: x,
        cy: y,
        r: Math.max(12, petalLength * 0.24),
        fill: 'none',
        stroke: ctx.color(index % 5),
        strokeWidth: 1.6,
        opacity: 0.9,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: frame.cx + Math.cos(angle) * (length + petalLength * 0.24 + 14),
        y: frame.cy + Math.sin(angle) * (length + petalLength * 0.24 + 14) + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderDot({
      cx: frame.cx,
      cy: frame.cy,
      r: petalLength * 0.22,
      fill: theme.backgroundColor,
      stroke: theme.primaryColor,
      strokeWidth: 2,
    }),
  );

  return parts.join('');
}

export const flowerDefinition: ChartDefinition<'Flower'> = {
  type: 'Flower',
  name: '花瓣图',
  use: '围绕中心的并列构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
