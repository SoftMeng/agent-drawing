import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderProportionBar } from './plot-kit.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 徽章墙：成就徽章阵列，达成为彩色，未达成为置灰加进度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const grid = tileGrid(ctx.area, items.length, 170, 120);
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
    const progress = Math.max(0, Math.min(100, item.value ?? 0));
    const earned = progress >= 100;
    const color = earned ? familyOf(ctx.color(index % 6)).accent : DIAGRAM.connector;
    const fragment = symbolFor(item.label, item.description);
    const size = Math.min(40, cellHeight * 0.32);

    parts.push(
      renderSurface({
        path: shapePath('rect', cellWidth, cellHeight, options.seed + index, options.isHandDrawn, 14),
        x,
        y,
        fill: earned ? DIAGRAM.cardFill : DIAGRAM.groupFill,
        stroke: earned ? color : DIAGRAM.cardStroke,
        strokeWidth: earned ? 1.6 : 1.2,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - SPACE.md * 2, FONT.archItem)],
        x: x + SPACE.md,
        y: y + SPACE.md + FONT.archItem * 0.9,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: earned ? DIAGRAM.cardInk : DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (fragment) {
      parts.push(renderSymbol({ x: x + SPACE.md, y: y + cellHeight - size - SPACE.lg, size, fragment, color, opacity: earned ? 1 : 0.5 }));
    }
    if (!earned) {
      parts.push(
        renderProportionBar(
          { x: x + SPACE.md, y: y + cellHeight - SPACE.sm - 6, width: cellWidth - SPACE.md * 2, height: 5 },
          progress / 100,
          DIAGRAM.connector,
          { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
        ),
      );
    }
  });

  return parts.join('');
}

export const badgeWallDefinition: ChartDefinition<'BadgeWall'> = {
  type: 'BadgeWall',
  name: '徽章墙',
  use: '成就体系、勋章进度、任务集章',
  fields: 'items 的 label 为徽章名、value 为进度（0~100，满 100 视为获得）、description 可指定 lucide 图标名',
  dataShape: 'items',
  render,
};
