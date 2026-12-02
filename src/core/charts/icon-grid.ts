import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 图标栅格：纯符号 + 名称的均齐网格，无卡片框。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 96, 88);
  const columns = Math.min(grid.columns, items.length);
  const rows = Math.ceil(items.length / columns);
  const cellWidth = (ctx.area.width - SPACE.md * (columns - 1)) / columns;
  const cellHeight = (ctx.area.height - SPACE.md * (rows - 1)) / rows;
  const size = Math.min(36, cellHeight * 0.42);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const cx = ctx.area.x + column * (cellWidth + SPACE.md) + cellWidth / 2;
    const cy = ctx.area.y + row * (cellHeight + SPACE.md);
    const color = familyOf(ctx.color(index % 6)).accent;
    const fragment = symbolFor(item.label, item.description);

    if (fragment) {
      parts.push(renderSymbol({ x: cx - size / 2, y: cy - size / 2 - 8, size, fragment, color }));
    }
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - SPACE.xs, FONT.archItemMin)],
        x: cx,
        y: cy + size / 2 + 18,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const iconGridDefinition: ChartDefinition<'IconGrid'> = {
  type: 'IconGrid',
  name: '图标栅格',
  use: '图标库总览、能力分类、功能入口设计',
  fields: 'items 的 label 为名称、description 为 lucide 图标名（缺省按语义推断）',
  dataShape: 'items',
  render,
};
