import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderAvatar } from './card-kit.js';
import { tileGrid } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

/**
 * 联系卡：头像 + 姓名 + 职位 + 联系方式。
 * 通讯录、名片墙该有的样子。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const grid = tileGrid(ctx.area, items.length, 260, 190);
  const cardHeight = Math.min(190, grid.cellHeight);
  const originY =
    ctx.area.y + Math.max(0, (ctx.area.height - (cardHeight * grid.rows + SPACE.md * (grid.rows - 1))) / 2);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const col = index % grid.columns;
    const row = Math.floor(index / grid.columns);
    const box = {
      x: ctx.area.x + (grid.cellWidth + SPACE.md) * col,
      y: originY + (cardHeight + SPACE.md) * row,
      width: grid.cellWidth,
      height: cardHeight,
    };
    const color = ctx.color(index % 6);
    const radius = Math.min(28, box.height * 0.22);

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
      renderAvatar(box.x + SPACE.lg + radius, box.y + SPACE.lg + radius, radius, item.label, color, font),
      renderTextBlock({
        lines: [truncateText(item.label, box.width - radius * 2 - SPACE.lg * 3, FONT.archGroup)],
        x: box.x + SPACE.lg * 2 + radius * 2,
        y: box.y + SPACE.lg + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (item.group) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.group, box.width - radius * 2 - SPACE.lg * 3, FONT.archItem)],
          x: box.x + SPACE.lg * 2 + radius * 2,
          y: box.y + SPACE.lg + FONT.archGroup * 0.9 + FONT.archItem * 1.4,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: familyOf(color).accent,
          anchor: 'start',
          weight: 600,
        }),
      );
    }

    // 联系方式按分隔符拆行，一条一行
    const contacts = (item.description ?? '')
      .split('·')
      .map((line) => line.trim())
      .filter(Boolean);
    contacts.forEach((line, lineIndex) => {
      parts.push(
        renderTextBlock({
          lines: [truncateText(line, box.width - SPACE.lg * 3, FONT.archItem)],
          x: box.x + SPACE.lg * 2,
          y: box.y + SPACE.lg * 2 + radius * 2 + FONT.archGroup * 0.9 + lineIndex * FONT.archItem * 1.6,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.85,
        }),
      );
    });
  });

  return parts.join('');
}

export const contactCardDefinition: ChartDefinition<'ContactCard'> = {
  type: 'ContactCard',
  name: '联系卡',
  use: '联系人名录、名片墙、对接人一览',
  fields: 'items 的 label 为姓名、group 为职位、description 为联系方式',
  dataShape: 'items',
  render,
};
