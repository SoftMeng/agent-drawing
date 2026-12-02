import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPictoRow, renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 象形分数：每条目 N 个符号中 k 个实心，占比一目了然。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && (item.secondary ?? 0) > 0,
  );
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const value = item.value ?? 0;
    const total = Math.max(1, Math.round(item.secondary ?? 0));
    // 槽位太多时聚合：一个符号代表多个单位，保证行不越界
    const slots = Math.min(total, 20);
    const unitsPerSlot = total / slots;
    const slotsFilled = value / unitsPerSlot;
    const filled = Math.floor(slotsFilled);
    const partial = slotsFilled - filled;
    const unit = Math.max(6, Math.min(26, (ctx.area.width * 0.52 - SPACE.md * slots) / slots));
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = ctx.area.y + rowH * index;
    const fragment = symbolFor(item.label, item.description);

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 190, FONT.archItem)],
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
      parts.push(
        renderPictoRow({
          x: ctx.area.x + 200,
          y: y + rowH / 2 - unit / 2,
          unit,
          gap: 4,
          total: slots,
          filled,
          partial,
          fragment,
          color,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [`${value} / ${total}`],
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

export const pictoFractionDefinition: ChartDefinition<'PictoFraction'> = {
  type: 'PictoFraction',
  name: '象形分数图',
  use: '库存占用、名额剩余、完成名额展示',
  fields: 'items 的 label 为条目、value 为已用数、secondary 为总数；description 可指定 lucide 图标名',
  dataShape: 'items',
  render,
};
