import type { ChartContext, ChartDefinition } from './definition.js';
import { renderAvatar } from './card-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 头像条：成员头像一排，附姓名与角色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const slot = Math.min(132, (ctx.area.width - SPACE.lg) / items.length);
  const blockWidth = slot * items.length;
  const startX = ctx.area.x + (ctx.area.width - blockWidth) / 2 + slot / 2;
  const centerY = ctx.area.y + ctx.area.height * 0.36;
  const radius = Math.min(38, slot * 0.3);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const cx = startX + slot * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderAvatar(cx, centerY, radius, item.label, color, options.font),
      renderTextBlock({
        lines: [truncateText(item.label, slot - SPACE.xs, FONT.archItem)],
        x: cx,
        y: centerY + radius + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
    const note = item.description?.trim();
    if (note) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(note, slot - SPACE.xs, FONT.archItemMin)],
          x: cx,
          y: centerY + radius + 44,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'middle',
        }),
      );
    }
  });

  return parts.join('');
}

export const avatarStripDefinition: ChartDefinition<'AvatarStrip'> = {
  type: 'AvatarStrip',
  name: '头像条',
  use: '团队介绍、嘉宾名单、项目成员展示',
  fields: 'items 的 label 为姓名、description 为角色或说明',
  dataShape: 'items',
  render,
};
