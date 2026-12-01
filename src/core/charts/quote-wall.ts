import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { fitText } from '../text/layout.js';
import { metricsFor } from '../text/metrics.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

interface QuoteCard {
  quote: string;
  author: string;
  lines: string[];
}

/**
 * 语录墙：引语卡片成排铺开，大引号压角，作者落款。
 * 证言、反馈、用户之声该有的样子。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const metrics = metricsFor(font.id);
  const padding = SPACE.lg;
  const glyphBand = FONT.archGroup * 0.9;
  const lineHeight = FONT.archGroup * 1.4;

  const columns = Math.max(
    1,
    Math.min(items.length, Math.floor((ctx.area.width + SPACE.md) / (280 + SPACE.md))),
  );
  const rows = Math.ceil(items.length / columns);
  const cellWidth = (ctx.area.width - SPACE.md * (columns - 1)) / columns;

  // 卡片高度按最长引语定，短引语不留空白
  const cards: QuoteCard[] = items.map((item) => ({
    quote: item.label,
    author: item.description ?? '',
    lines: fitText(item.label, {
      maxWidth: cellWidth - padding * 2,
      fontSize: FONT.archGroup,
      maxLines: 6,
      behavior: 'wrap',
      metrics,
    }).lines,
  }));
  const contentHeight = Math.max(
    ...cards.map(
      (card) =>
        padding + glyphBand + card.lines.length * lineHeight + (card.author ? FONT.archItem * 2 : 0) + padding,
    ),
  );
  const cardHeight = Math.min(contentHeight, 200, (ctx.area.height - SPACE.md * (rows - 1)) / rows);
  const originY = ctx.area.y + Math.max(0, (ctx.area.height - (cardHeight * rows + SPACE.md * (rows - 1))) / 2);

  const parts: string[] = [ctx.title()];

  cards.forEach((card, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const box = {
      x: ctx.area.x + (cellWidth + SPACE.md) * col,
      y: originY + (cardHeight + SPACE.md) * row,
      width: cellWidth,
      height: cardHeight,
    };
    const color = ctx.color(index % 6);

    parts.push(
      renderPanel({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
      // 左侧引文色条：不依赖符号字形，跨字体稳定
      renderPanel({
        x: box.x,
        y: box.y + 10,
        width: 4,
        height: box.height - 20,
        radius: 2,
        fill: color,
        stroke: 'none',
      }),
      renderTextBlock({
        lines: card.lines,
        x: box.x + padding,
        y: box.y + padding + glyphBand + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
        lineHeight: 1.4,
      }),
    );

    if (card.author) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(card.author, box.width - padding * 2, FONT.archItem)],
          x: box.x + padding,
          y: box.y + box.height - padding * 0.8,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: familyOf(color).accent,
          anchor: 'start',
          weight: 600,
        }),
      );
    }
  });

  return parts.join('');
}

export const quoteWallDefinition: ChartDefinition<'QuoteWall'> = {
  type: 'QuoteWall',
  name: '语录墙',
  use: '用户证言、反馈墙、评价展示',
  fields: 'items 的 label 为引语、description 为作者',
  dataShape: 'items',
  render,
};
