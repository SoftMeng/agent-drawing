import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';

/** 漏斗图：逐级收窄的转化流程。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const maxValue = Math.max(...items.map((item) => item.value!), 0) || 1;
  const gap = 6;
  const rowHeight = clamp((ctx.area.height - gap * (items.length - 1)) / items.length, 40, 160);
  const maxWidth = ctx.area.width * 0.58;
  const centerX = ctx.area.x + ctx.area.width * 0.56;

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const value = item.value!;
    const width = (value / maxValue) * maxWidth;
    const nextValue = items[index + 1]?.value ?? value * 0.86;
    const nextWidth = (nextValue / maxValue) * maxWidth;
    const y = ctx.area.y + index * (rowHeight + gap);
    const halfTop = width / 2;
    const halfBottom = nextWidth / 2;

    parts.push(
      renderPolygon({
        points: [
          { x: centerX - halfTop, y },
          { x: centerX + halfTop, y },
          { x: centerX + halfBottom, y: y + rowHeight },
          { x: centerX - halfBottom, y: y + rowHeight },
        ],
        fill: ctx.color(index % 5),
        stroke: theme.primaryColor,
        strokeWidth: 1,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: ctx.area.x,
        y: y + rowHeight / 2 + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 600,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [`${Math.round((value / maxValue) * 100)}%`],
        x: ctx.area.x + ctx.area.width,
        y: y + rowHeight / 2 + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'end',
      }),
    );
  });

  return parts.join('');
}

export const funnelDefinition: ChartDefinition<'Funnel'> = {
  type: 'Funnel',
  name: '漏斗图',
  use: '逐级转化的流失与留存',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
