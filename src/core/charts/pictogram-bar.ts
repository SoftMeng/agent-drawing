import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPictoRow, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const TOTAL_UNITS = 10;

/** 象形条形图：每个条目一排符号，1 符号 = 十分之一量级，尾段半透明。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const unitValue = max / TOTAL_UNITS;
  const unit = Math.min(26, (ctx.area.width * 0.55) / TOTAL_UNITS - 4);
  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const value = item.value ?? 0;
    const exact = value / unitValue;
    const filled = Math.floor(exact);
    const partial = exact - filled;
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
          total: TOTAL_UNITS,
          filled,
          partial,
          fragment,
          color,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [`${value}`],
        x: ctx.area.x + 200 + TOTAL_UNITS * (unit + 4) + SPACE.md,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const pictogramBarDefinition: ChartDefinition<'PictogramBar'> = {
  type: 'PictogramBar',
  name: '象形条形图',
  use: '人口与数量类比、科普图示、报告插图',
  fields: 'items 的 label 为类目、value 为数量；description 可指定 lucide 图标名，缺省按语义推断',
  dataShape: 'items',
  render,
};
