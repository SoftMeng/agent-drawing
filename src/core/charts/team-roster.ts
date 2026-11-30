import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderAvatar } from './card-kit.js';
import { lanesFromItems, renderLaneTitle } from './board-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

/**
 * 团队名册：按组分区，成员以头像卡排列。
 * 谁在哪组、负责什么，一眼看清。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const lanes = lanesFromItems(items, '未分组');
  const laneHeight = (ctx.area.height - SPACE.md * (lanes.length - 1)) / lanes.length;
  const cardHeight = Math.min(118, laneHeight - FONT.archGroup * 2.4);
  const widest = Math.max(...lanes.map((lane) => lane.items.length));
  const cardWidth = Math.min(240, (ctx.area.width - SPACE.md * (widest - 1)) / widest);

  const parts: string[] = [ctx.title()];

  lanes.forEach((lane, laneIndex) => {
    const laneTop = ctx.area.y + (laneHeight + SPACE.md) * laneIndex;
    parts.push(
      // 车道底色带：整行铺满，右侧留白成为有意为之的空白
      renderPanel({
        x: ctx.area.x,
        y: laneTop,
        width: ctx.area.width,
        height: laneHeight,
        radius: 14,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
        handDrawn: false,
        seed: 0,
      }),
      renderLaneTitle(lane.label, lane.items.length, {
        x: ctx.area.x + SPACE.md,
        y: laneTop + FONT.archGroup,
        color: DIAGRAM.cardInk,
        font,
      }),
    );

    lane.items.forEach((item, index) => {
      const x = ctx.area.x + SPACE.md + (cardWidth + SPACE.md) * index;
      const y = laneTop + FONT.archGroup * 2;
      const color = ctx.color(index % 6);
      const radius = Math.min(26, cardHeight * 0.24);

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
          seed: ctx.options.seed + laneIndex * 7 + index,
        }),
        renderAvatar(x + SPACE.lg + radius, y + cardHeight / 2, radius, item.label, color, font),
        renderTextBlock({
          lines: [truncateText(item.label, cardWidth - radius * 2 - SPACE.lg * 3, FONT.archGroup)],
          x: x + SPACE.lg * 2 + radius * 2,
          y: y + cardHeight / 2 - (item.description ? FONT.archItem * 0.1 : FONT.archGroup * 0.34),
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
            lines: [truncateText(item.description, cardWidth - radius * 2 - SPACE.lg * 3, FONT.archItem)],
            x: x + SPACE.lg * 2 + radius * 2,
            y: y + cardHeight / 2 + FONT.archItem * 1.35,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.groupInk,
            anchor: 'start',
            opacity: 0.8,
          }),
        );
      }
    });
  });

  return parts.join('');
}

export const teamRosterDefinition: ChartDefinition<'TeamRoster'> = {
  type: 'TeamRoster',
  name: '团队名册',
  use: '团队分组、成员名册、职责一览',
  fields: 'items 的 label 为姓名、group 为分组、description 为职责',
  dataShape: 'items',
  render,
};
