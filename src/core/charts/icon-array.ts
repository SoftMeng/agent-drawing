import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 图标阵列：一个符号代表一个单位，阵列铺满即计数。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const columns = Math.max(6, Math.ceil(Math.sqrt(items.length * (ctx.area.width / ctx.area.height))));
  const cellW = ctx.area.width / columns;
  const cellH = Math.min(96, (ctx.area.height - SPACE.md) / Math.ceil(items.length / columns));
  const size = Math.min(34, cellW * 0.32, cellH * 0.4);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = ctx.area.x + cellW * (column + 0.5);
    const y = ctx.area.y + cellH * row;
    const color = familyOf(ctx.color(index % 6)).accent;
    const fragment = symbolFor(item.label, item.description);

    if (fragment) {
      for (let unit = 0; unit < Math.min(item.value ?? 0, 12); unit += 1) {
        parts.push(renderSymbol({ x: x - size / 2 + (unit % 4) * (size + 3), y: y + Math.floor(unit / 4) * (size + 3), size, fragment, color }));
      }
    }
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, cellW - SPACE.sm, FONT.archItemMin)],
        x,
        y: y + cellH - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${item.value}`],
        x: x + cellW / 2 + SPACE.xs,
        y: y - 2,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const iconArrayDefinition: ChartDefinition<'IconArray'> = {
  type: 'IconArray',
  name: '图标阵列',
  use: '单位化计数展示、样本构成、一图一物的信息图',
  fields: 'items 的 label 为类目、value 为数量（每符号计 1）；description 可指定 lucide 图标名',
  dataShape: 'items',
  render,
};
