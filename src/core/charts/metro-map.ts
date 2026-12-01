import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 地铁线路图：每条线一条泳道，站序即数组顺序，线段只用 45° 与水平。
 * 多线并行、换乘关系一眼看清，像真的线路图而不只是折线图。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const lines = [...new Set(items.map((item) => item.group?.trim() || '线路'))].map((name) => ({
    name,
    stations: items.filter((item) => (item.group?.trim() || '线路') === name),
  }));

  const longest = Math.max(...lines.map((line) => line.stations.length));
  const step = Math.min(96, (ctx.area.width - 120) / Math.max(1, longest - 1));
  const laneHeight = ctx.area.height / lines.length;
  const parts: string[] = [ctx.title()];

  lines.forEach((line, lineIndex) => {
    const color = ctx.color(lineIndex % 6);
    const laneY = ctx.area.y + laneHeight * lineIndex + laneHeight / 2;
    const points = line.stations.map((station, index) => ({
      x: ctx.area.x + 70 + index * step,
      // 相邻站交替上下：线段自然成 45°，站点之间不挤在一起
      y: laneY + (index % 2 === 0 ? -step / 2 : step / 2),
    }));

    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 4,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + lineIndex,
        sharp: true,
      }),
    );

    points.forEach((point, index) => {
      const station = line.stations[index]!;
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 5.5,
          fill: theme.backgroundColor,
          stroke: color,
          strokeWidth: 2.6,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [truncateText(station.label, step + 24, FONT.archItem)],
          x: point.x,
          y: point.y + (index % 2 === 0 ? -16 : 26),
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 500,
        }),
      );
    });

    parts.push(
      renderTextBlock({
        lines: [line.name],
        x: ctx.area.x,
        y: laneY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: SURFACE_INK,
        anchor: 'start',
        weight: 700,
      }),
    );
  });

  return parts.join('');
}

export const metroMapDefinition: ChartDefinition<'MetroMap'> = {
  type: 'MetroMap',
  name: '地铁线路图',
  use: '多线路并行、站点顺序与换乘关系',
  fields: 'items 的 label 为站名、group 为线路名，数组内顺序即站序',
  dataShape: 'items',
  render,
};
