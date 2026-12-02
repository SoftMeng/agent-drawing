import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderBadge } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 故事板：分镜卡网格（序号徽标 + 场景 + 图注）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 190, 120);
  const cellHeight = Math.min(grid.cellHeight, 190);
  const rows = Math.ceil(items.length / grid.columns);
  const totalHeight = rows * cellHeight + (rows - 1) * SPACE.md;
  const top = ctx.area.y + Math.max(0, (ctx.area.height - totalHeight) / 2);
  const parts: string[] = [];

  items.forEach((item, index) => {
    const column = index % grid.columns;
    const row = Math.floor(index / grid.columns);
    const box = {
      x: ctx.area.x + column * (grid.cellWidth + SPACE.md),
      y: top + row * (cellHeight + SPACE.md),
      width: grid.cellWidth,
      height: cellHeight,
    };
    const family = familyOf(ctx.color(index % 6));
    parts.push(
      renderSurface({
        path: shapePath('rect', box.width, box.height, options.seed + index, options.isHandDrawn, 8),
        x: box.x,
        y: box.y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderBadge({
        x: box.x + SPACE.md,
        y: box.y + SPACE.md,
        value: item.value ?? index + 1,
        size: 22,
        fill: family.accent,
        textColor: DIAGRAM.markInk,
        fontFamily: options.font.latin,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, box.width - SPACE.md * 2, FONT.archItem)],
        x: box.x + SPACE.md,
        y: box.y + 62,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [truncateText(item.description ?? '', box.width - SPACE.md * 2, FONT.archItemMin)],
        x: box.x + SPACE.md,
        y: box.y + 82,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const storyBoardDefinition: ChartDefinition<'StoryBoard'> = {
  type: 'StoryBoard',
  name: '故事板',
  use: '分镜脚本、视频脚本、产品叙事编排',
  fields: 'items 的 label 为场景、description 为图注、value 为镜号',
  dataShape: 'items',
  render,
};
