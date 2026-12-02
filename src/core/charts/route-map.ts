import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 路线图：多条线路各占一条泳道，站点按顺序连线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const lines = [...new Set(items.map((item) => item.group?.trim() || '线路'))];
  const parts: string[] = [];
  const plot = { x: ctx.area.x + 60, y: ctx.area.y + 30, width: ctx.area.width - 90, height: ctx.area.height - 70 };
  const laneHeight = plot.height / lines.length;

  lines.forEach((line, lineIndex) => {
    const stops = items
      .filter((item) => (item.group?.trim() || '线路') === line)
      .sort((a, b) => (a.value ?? 0) - (b.value ?? 0));
    if (stops.length === 0) return;
    const color = familyOf(ctx.color(lineIndex % 6)).accent;
    const y = plot.y + laneHeight * (lineIndex + 0.5);
    const points = stops.map((stop, index) => ({
      x: plot.x + (plot.width * index) / Math.max(1, stops.length - 1),
      y,
    }));
    if (points.length > 1) {
      parts.push(
        renderPolyline(points, {
          color,
          strokeWidth: 2.4,
          handDrawn: options.isHandDrawn,
          seed: options.seed + lineIndex,
        }),
      );
    }
    points.forEach((point, index) => {
      parts.push(
        renderDot({ cx: point.x, cy: point.y, r: 5, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
        renderTextBlock({
          lines: [truncateText(stops[index]!.label, 90, FONT.archItemMin)],
          x: point.x,
          y: point.y - 12,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    });
    parts.push(
      renderTextBlock({
        lines: [line],
        x: ctx.area.x,
        y: y + 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'start',
        weight: 700,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const routeMapDefinition: ChartDefinition<'RouteMap'> = {
  type: 'RouteMap',
  name: '路线图',
  use: '线路规划、站点分布、物流路径',
  fields: 'items 的 group 为线路、label 为站点、value 为站点顺序',
  dataShape: 'items',
  render,
};
