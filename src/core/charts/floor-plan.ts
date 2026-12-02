import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 平面图：按区域分排的房块示意（面积决定块宽）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const zones = [...new Set(items.map((item) => item.group?.trim() || '房间'))];
  const parts: string[] = [];
  const plot = { x: ctx.area.x + 30, y: ctx.area.y + 30, width: ctx.area.width - 60, height: ctx.area.height - 70 };
  const zoneHeight = plot.height / zones.length;

  zones.forEach((zone, zoneIndex) => {
    const rooms = items.filter((item) => (item.group?.trim() || '房间') === zone);
    const total = Math.max(
      1,
      rooms.reduce((sum, item) => sum + Math.abs(item.value ?? 0), 0),
    );
    let cursor = plot.x;
    const y = plot.y + zoneHeight * zoneIndex + zoneHeight * 0.18;
    const height = Math.min(zoneHeight * 0.64, 96);
    const color = familyOf(ctx.color(zoneIndex % 6)).accent;

    rooms.forEach((room, roomIndex) => {
      const width = (Math.abs(room.value ?? 0) / total) * plot.width;
      parts.push(
        renderSurface({
          path: shapePath('rect', Math.max(12, width - 6), height, options.seed + roomIndex, options.isHandDrawn, 6),
          x: cursor,
          y,
          fill: color,
          opacity: 0.16,
          stroke: color,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [truncateText(room.label, Math.max(0, width - 20), FONT.archItemMin)],
          x: cursor + 10,
          y: y + height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
          weight: 600,
        }),
      );
      cursor += width;
    });

    parts.push(
      renderTextBlock({
        lines: [zone],
        x: plot.x,
        y: y - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const floorPlanDefinition: ChartDefinition<'FloorPlan'> = {
  type: 'FloorPlan',
  name: '平面图',
  use: '楼层布局、房间分配、面积构成',
  fields: 'items 的 group 为区域/楼层、label 为房间、value 为面积',
  dataShape: 'items',
  render,
};
