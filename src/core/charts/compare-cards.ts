import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 卡头高度。 */
const HEADER_H = 52;

/** 对比卡：每个方案一张卡，卡内逐条列出它的要点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { font } = options;
  const schemes = [...new Set(items.map((item) => item.group?.trim() || '方案 A'))];

  const gap = 24;
  const cardWidth = (ctx.area.width - gap * (schemes.length - 1)) / Math.max(1, schemes.length);
  const entriesOf = (scheme: string) =>
    items.filter((item) => (item.group?.trim() || '方案 A') === scheme);
  // 卡片按内容定高，不留大片空白
  const contentHeight = Math.max(
    ...schemes.map(
      (scheme) =>
        HEADER_H +
        14 +
        entriesOf(scheme).reduce(
          (sum, entry) => sum + (entry.description ? 42 : 28),
          0,
        ) +
        16,
    ),
  );
  const cardHeight = Math.min(ctx.area.height, Math.max(220, contentHeight));
  const top = ctx.area.y + (ctx.area.height - cardHeight) / 2;

  const parts: string[] = [ctx.title()];

  schemes.forEach((scheme, columnIndex) => {
    const x = ctx.area.x + columnIndex * (cardWidth + gap);
    const color = ctx.color(columnIndex % 6);
    const entries = entriesOf(scheme);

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
        height: HEADER_H,
        radius: RADIUS.panel,
        fill: tint(color, 0.88),
        stroke: 'none',
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(scheme, cardWidth - 32, FONT.archGroup)],
        x: x + 16,
        y: top + 33,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'start',
        weight: 700,
      }),
    );

    let cursor = top + HEADER_H + 14;
    for (const entry of entries) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(entry.label, cardWidth - 32, FONT.archItem)],
          x: x + 16,
          y: cursor + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
          weight: 500,
        }),
      );
      if (entry.description) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(entry.description, cardWidth - 32, FONT.axisLabel)],
            x: x + 16,
            y: cursor + FONT.archItem * 1.5,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.groupInk,
            anchor: 'start',
            opacity: 0.75,
          }),
        );
      }
      cursor += entry.description ? 42 : 28;
    }
  });

  return parts.join('');
}

export const compareCardsDefinition: ChartDefinition<'CompareCards'> = {
  type: 'CompareCards',
  name: '方案对比卡',
  use: '多方案并列对比、选型评估、卖点对照',
  fields: 'items[].group 为方案名、label 为要点、description 为补充说明',
  dataShape: 'items',
  render,
};
