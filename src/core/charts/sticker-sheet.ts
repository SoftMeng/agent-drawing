import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 贴纸表：图标卡片阵列，一卡一符号。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 150, 110);
  const columns = Math.min(grid.columns, items.length);
  const rows = Math.ceil(items.length / columns);
  const cellWidth = (ctx.area.width - SPACE.md * (columns - 1)) / columns;
  const cellHeight = (ctx.area.height - SPACE.md * (rows - 1)) / rows;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = ctx.area.x + column * (cellWidth + SPACE.md);
    const y = ctx.area.y + row * (cellHeight + SPACE.md);
    const color = familyOf(ctx.color(index % 6)).accent;
    const fragment = symbolFor(item.label, item.description);
    const size = Math.min(44, cellHeight * 0.34);

    parts.push(
      renderSurface({
        path: shapePath('rect', cellWidth, cellHeight, options.seed + index, options.isHandDrawn, 14),
        x,
        y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - SPACE.md * 2, FONT.archItem)],
        x: x + SPACE.md,
        y: y + cellHeight - SPACE.sm,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (fragment) {
      parts.push(renderSymbol({ x: x + SPACE.md, y: y + SPACE.lg, size, fragment, color }));
    }
  });

  return parts.join('');
}

export const stickerSheetDefinition: ChartDefinition<'StickerSheet'> = {
  type: 'StickerSheet',
  name: '贴纸表',
  use: '图标目录、能力标签墙、物料一览',
  fields: 'items 的 label 为名称、description 为说明或 lucide 图标名',
  dataShape: 'items',
  render,
};
