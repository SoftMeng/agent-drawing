import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 评分对应的表情符号：1 星到 5 星各一档。 */
const RATING_FACES = ['angry', 'frown', 'meh', 'smile', 'laugh'] as const;

function faceOf(rating: number): string {
  return RATING_FACES[Math.max(0, Math.min(RATING_FACES.length - 1, Math.round(rating) - 1))]!;
}

/** 表情评分：每条目按评分给一档表情与实心星星。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const size = Math.min(28, rowH * 0.46);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const rating = Math.max(1, Math.min(5, item.value ?? 3));
    const y = ctx.area.y + rowH * index;
    const face = faceOf(rating);
    const fragment = symbolFor(face, face);
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 220, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (fragment) {
      parts.push(renderSymbol({ x: ctx.area.x + 240, y: y + rowH / 2 - size / 2, size, fragment, color }));
    }
    for (let star = 0; star < 5; star += 1) {
      const starFragment = symbolFor('star', 'star');
      if (!starFragment) break;
      parts.push(
        renderSymbol({
          x: ctx.area.x + 300 + star * (size * 0.9),
          y: y + rowH / 2 - size * 0.45,
          size: size * 0.9,
          fragment: starFragment,
          color: star < rating ? familyOf(ctx.color(4)).accent : DIAGRAM.connector,
          opacity: star < rating ? 1 : 0.4,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [`${rating} / 5`],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const emojiRatingDefinition: ChartDefinition<'EmojiRating'> = {
  type: 'EmojiRating',
  name: '表情评分图',
  use: '满意度调查、服务评价、课程反馈',
  fields: 'items 的 label 为评价对象、value 为评分（1~5）',
  dataShape: 'items',
  render,
};
