import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { tileGrid } from './card-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 色板：色块阵列，色值来自数据本身。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 150, 120);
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
    const swatchHeight = cellHeight * 0.6;
    const color = /^#[0-9a-f]{3,8}$/i.test(item.description?.trim() ?? '') ? item.description!.trim() : DIAGRAM.emptyCell;

    parts.push(
      renderSurface({
        path: shapePath('rect', cellWidth, swatchHeight, options.seed + index, options.isHandDrawn, 12),
        x,
        y,
        fill: color,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - SPACE.sm * 2, FONT.archItem)],
        x: x + SPACE.sm,
        y: y + swatchHeight + 22,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description?.trim() ?? ''],
        x: x + SPACE.sm,
        y: y + swatchHeight + 42,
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

export const colorPaletteDefinition: ChartDefinition<'ColorPalette'> = {
  type: 'ColorPalette',
  name: '色板图',
  use: '品牌色卡、配色方案展示、设计规范交付',
  fields: 'items 的 label 为色名、description 为色值（#RRGGBB）',
  dataShape: 'items',
  render,
};
