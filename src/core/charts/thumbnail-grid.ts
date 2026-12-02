import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 缩略图网格：等比占位块阵列，标注比例。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 170, 130);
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
    const thumbHeight = cellHeight * 0.68;
    const ratio = item.value ?? 16;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderSurface({
        path: shapePath('rect', cellWidth, thumbHeight, options.seed + index, options.isHandDrawn, 10),
        x,
        y,
        fill: DIAGRAM.emptyCell,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(10, cellWidth * 0.3), Math.max(6, thumbHeight * 0.18), options.seed + index + 1, options.isHandDrawn, 4),
        x: x + cellWidth * 0.35,
        y: y + thumbHeight * 0.41,
        fill: color,
        opacity: 0.65,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - SPACE.sm * 2, FONT.archItem)],
        x: x + SPACE.sm,
        y: y + thumbHeight + 22,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${ratio} : ${item.secondary ?? 9}`],
        x: x + cellWidth - SPACE.sm,
        y: y + thumbHeight + 22,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );
  });

  return parts.join('');
}

export const thumbnailGridDefinition: ChartDefinition<'ThumbnailGrid'> = {
  type: 'ThumbnailGrid',
  name: '缩略图网格',
  use: '素材比例规范、封面规格、媒体库结构',
  fields: 'items 的 label 为缩略图名、value 为宽、secondary 为高',
  dataShape: 'items',
  render,
};
