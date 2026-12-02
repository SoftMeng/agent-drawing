import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderBadge } from '../primitives/mark.js';
import { renderArrow } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

/**
 * 步骤卡：编号卡片串成一条流程，行间自动换行。
 * 步骤少而清晰，比流程图更轻。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const arrowGap = SPACE.xl;
  const cardWidth = 190;
  const perRow = Math.max(1, Math.min(items.length, Math.floor((ctx.area.width + arrowGap) / (cardWidth + arrowGap))));
  const rows = Math.ceil(items.length / perRow);
  const cardHeight = Math.min(124, (ctx.area.height - SPACE.md * (rows - 1)) / rows);
  const rowWidth = perRow * cardWidth + (perRow - 1) * arrowGap;
  const originX = ctx.area.x + Math.max(0, (ctx.area.width - rowWidth) / 2);
  const originY = ctx.area.y + Math.max(0, (ctx.area.height - (cardHeight * rows + SPACE.md * (rows - 1))) / 2);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const col = index % perRow;
    const row = Math.floor(index / perRow);
    const x = originX + (cardWidth + arrowGap) * col;
    const y = originY + (cardHeight + SPACE.md) * row;
    const color = ctx.color(index % 6);

    parts.push(
      renderPanel({
        x,
        y,
        width: cardWidth,
        height: cardHeight,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
      renderPanel({
        x,
        y,
        width: cardWidth,
        height: 5,
        radius: 2.5,
        fill: color,
        stroke: 'none',
      }),
      renderBadge({
        x: x + SPACE.lg,
        y: y + SPACE.lg,
        value: index + 1,
        size: 26,
        fill: color,
        textColor: DIAGRAM.markInk,
        fontFamily: font.latin,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cardWidth - SPACE.lg * 2 - 38, FONT.archGroup)],
        x: x + SPACE.lg + 26 + SPACE.md,
        y: y + SPACE.lg + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (item.description) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.description, cardWidth - SPACE.lg * 2, FONT.archItem)],
          x: x + SPACE.lg,
          y: y + SPACE.lg + 26 + FONT.archItem * 1.9,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.8,
        }),
      );
    }

    // 同行的下一步：箭头连到下一张卡
    const next = items[index + 1];
    if (next && col < perRow - 1) {
      const arrowY = y + cardHeight / 2;
      parts.push(
        renderArrow({
          x1: x + cardWidth + 6,
          y1: arrowY,
          x2: x + cardWidth + arrowGap - 6,
          y2: arrowY,
          color: theme.mutedColor,
          strokeWidth: 1.6,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + index,
          marker: ctx.marker,
        }),
      );
    }
  });

  return parts.join('');
}

export const stepCardsDefinition: ChartDefinition<'StepCards'> = {
  type: 'StepCards',
  name: '步骤卡',
  use: '流程步骤、操作指引、上线流程',
  fields: 'items 的 label 为步骤名、description 为说明',
  dataShape: 'items',
  render,
};
