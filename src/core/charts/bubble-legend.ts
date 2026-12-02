import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 气泡图例：面积编码的尺寸标尺。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const sizes = data.items
    .filter((item) => item.label.trim())
    .map((item) => ({ label: item.label.trim(), value: Math.abs(item.value ?? 0) }));
  if (sizes.length === 0) return '';

  const max = Math.max(...sizes.map((size) => size.value), 1);
  const min = Math.min(...sizes.map((size) => size.value), 0);
  const radiusOf = (value: number) => 8 + (Math.sqrt(value / max) * 34);

  const gap = SPACE.xl * 1.5;
  const totalWidth = sizes.reduce((sum, size) => sum + radiusOf(size.value) * 2 + gap, 0) - gap;
  const startX = ctx.area.x + (ctx.area.width - totalWidth) / 2;
  const baseY = ctx.area.y + ctx.area.height / 2 + 44;
  const parts: string[] = [];

  let cursor = startX;
  sizes.forEach((size, index) => {
    const radius = radiusOf(size.value);
    parts.push(
      renderDot({
        cx: cursor + radius,
        cy: baseY - radius,
        r: radius,
        fill: ctx.color(index % 6),
        opacity: 0.22,
      }),
      renderDot({
        cx: cursor + radius,
        cy: baseY - radius,
        r: radius,
        fill: 'none',
        stroke: ctx.color(index % 6),
        strokeWidth: 1.4,
      }),
      renderTextBlock({
        lines: [size.label],
        x: cursor + radius,
        y: baseY + 18,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
      }),
      renderTextBlock({
        lines: [String(size.value)],
        x: cursor + radius,
        y: baseY + 34,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
    cursor += radius * 2 + gap;
  });

  if (min < max) {
    parts.push(
      renderTextBlock({
        lines: ['面积与数值成正比'],
        x: ctx.area.x + ctx.area.width,
        y: ctx.area.y + 8,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const bubbleLegendDefinition: ChartDefinition<'BubbleLegend'> = {
  type: 'BubbleLegend',
  name: '气泡图例',
  use: '气泡图尺寸标尺、数值与面积对照',
  fields: 'items 的 label 为档位名、value 为对应数值',
  dataShape: 'items',
  render,
};
