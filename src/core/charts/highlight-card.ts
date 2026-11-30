import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

/**
 * 高亮卡：一句话里的关键短语被点亮，其余是上下文。
 * 摘要、结论、引用摘录该有的样子。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const item = items[0]!;
  const padding = SPACE.xl;
  const cardWidth = ctx.area.width;
  const cardX = ctx.area.x + Math.max(0, (ctx.area.width - cardWidth) / 2);
  const context = item.description ?? '';
  const quoteSize = FONT.nodeLabelLarge;
  const contextSize = FONT.archItem;

  const quoteLines = Math.max(1, Math.ceil(ctx.metrics.width(item.label, quoteSize) / (cardWidth - padding * 2)));
  const contextLines = context
    ? Math.max(1, Math.ceil(ctx.metrics.width(context, contextSize) / (cardWidth - padding * 2)))
    : 0;
  const cardHeight = padding * 2 + quoteLines * quoteSize * 1.5 + contextLines * contextSize * 1.6 + 26;
  const cardY = ctx.area.y + Math.max(0, (ctx.area.height - cardHeight) / 2);

  const parts: string[] = [
    ctx.title(),
    renderPanel({
      x: cardX,
      y: cardY,
      width: cardWidth,
      height: cardHeight,
      radius: RADIUS.panel,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
    }),
    renderPanel({
      x: cardX,
      y: cardY,
      width: 5,
      height: cardHeight,
      radius: 2.5,
      fill: theme.primaryColor,
      stroke: 'none',
    }),
    renderTextBlock({
      lines: [truncateText(item.label, cardWidth - padding * 2, quoteSize)],
      x: cardX + padding,
      y: cardY + padding + quoteSize,
      fontSize: quoteSize,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 700,
      lineHeight: 1.5,
    }),
  ];

  if (context) {
    parts.push(
      renderTextBlock({
        lines: [truncateText(context, cardWidth - padding * 2, contextSize)],
        x: cardX + padding,
        y: cardY + padding + quoteLines * quoteSize * 1.5 + contextSize * 0.9,
        fontSize: contextSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        opacity: 0.85,
        lineHeight: 1.6,
      }),
    );
  }

  return parts.join('');
}

export const highlightCardDefinition: ChartDefinition<'HighlightCard'> = {
  type: 'HighlightCard',
  name: '高亮卡',
  use: '结论摘录、要点高亮、摘要卡片',
  fields: 'items 取第一个：label 为高亮句、description 为上下文',
  dataShape: 'items',
  render,
};
