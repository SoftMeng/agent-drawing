import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { wrapText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 金句卡：引文为主，出处压底。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const count = items.length;
  const gap = 28;
  const cardWidth = Math.max(220, (ctx.area.width - (count - 1) * gap) / count);
  const cardHeight = Math.min(ctx.area.height, 260);
  const startX = ctx.area.x + (ctx.area.width - (count * cardWidth + (count - 1) * gap)) / 2;
  const top = ctx.area.y + (ctx.area.height - cardHeight) / 2;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const x = startX + index * (cardWidth + gap);
    const color = ctx.color(index % 6);
    const inner = cardWidth - 56;
    const lines = wrapText(item.label, inner, FONT.nodeLabel, 5);
    const lineHeight = FONT.nodeLabel * 1.45;

    parts.push(
      renderPanel({
        x,
        y: top,
        width: cardWidth,
        height: cardHeight,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
    );
    parts.push(
      renderPanel({
        x,
        y: top,
        width: cardWidth,
        height: 5,
        radius: 2.5,
        fill: color,
        stroke: 'none',
      }),
    );
    parts.push(
      renderTextBlock({
        lines: ['“'],
        x: x + 22,
        y: top + 62,
        fontSize: 52,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: tint(color, 0.35),
        anchor: 'start',
        weight: 700,
      }),
    );
    parts.push(
      renderTextBlock({
        lines,
        x: x + 28,
        y: top + 92 + Math.max(0, (cardHeight - 190) / 2),
        fontSize: FONT.nodeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
        lineHeight: 1.45,
      }),
    );

    if (item.description) {
      const descSize = FONT.archItem;
      parts.push(
        renderTextBlock({
          lines: [item.description],
          x: x + 28,
          y: top + cardHeight - 26,
          fontSize: descSize,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.75,
        }),
      );
    }
  });

  return parts.join('');
}

export const quoteCardDefinition: ChartDefinition<'QuoteCard'> = {
  type: 'QuoteCard',
  name: '金句卡',
  use: '结论强调、观点引用、语录展示',
  fields: 'items[].label 为引文，description 为出处',
  dataShape: 'items',
  render,
};
