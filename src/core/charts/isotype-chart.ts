import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 等值型图：每类目一种符号一行，数值贴在行尾。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const size = Math.min(30, rowH * 0.5);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    const fragment = symbolFor(item.label, item.description);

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
      renderTextBlock({
        lines: [`${item.value}${item.secondary !== undefined ? ` / ${item.secondary}` : ''}`],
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

    if (fragment) {
      const repeat = Math.max(1, Math.min(8, Math.round((item.value ?? 0) / Math.max(1, item.secondary ?? 1))));
      for (let unit = 0; unit < repeat; unit += 1) {
        parts.push(
          renderSymbol({
            x: ctx.area.x + 240 + unit * (size + SPACE.sm),
            y: y + rowH / 2 - size / 2,
            size,
            fragment,
            color,
          }),
        );
      }
    }
  });

  return parts.join('');
}

export const isotypeChartDefinition: ChartDefinition<'IsotypeChart'> = {
  type: 'IsotypeChart',
  name: '等值型图',
  use: '统计科普、物料清单图示、分类计数',
  fields: 'items 的 label 为类目、value 为数量、secondary 为每符号代表数量；description 可指定 lucide 图标名',
  dataShape: 'items',
  render,
};
