import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 时刻换算：HH:MM → 当天分钟数。 */
function minutesOf(time: string): number {
  const match = time.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** 线路班次表：每条线路一行，发车时刻落在当日时间轴上。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const routes = [...new Set(items.map((item) => item.group?.trim() || '线路'))];
  const nameW = 128;
  const plot = {
    x: ctx.area.x + nameW,
    y: ctx.area.y + 26,
    width: ctx.area.width - nameW - SPACE.xxxl,
    height: ctx.area.height - 46,
  };
  const rowH = plot.height / routes.length;
  const parts: string[] = [ctx.title()];

  // 时间轴刻度：0 / 6 / 12 / 18 / 24 点
  for (const hour of [0, 6, 12, 18, 24]) {
    const x = plot.x + (plot.width * hour) / 24;
    parts.push(
      renderTextBlock({
        lines: [`${String(hour).padStart(2, '0')}:00`],
        x,
        y: plot.y - 10,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
      renderLine({
        x1: x,
        y1: plot.y,
        x2: x,
        y2: plot.y + plot.height,
        color: DIAGRAM.connector,
        strokeWidth: 1,
        opacity: 0.35,
      }),
    );
  }

  routes.forEach((route, index) => {
    const y = plot.y + rowH * (index + 0.5);
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderLine({
        x1: plot.x,
        y1: y,
        x2: plot.x + plot.width,
        y2: y,
        color: DIAGRAM.emptyCell,
        strokeWidth: 8,
      }),
      renderTextBlock({
        lines: [truncateText(route, nameW - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    items
      .filter((item) => (item.group?.trim() || '线路') === route)
      .forEach((item) => {
        const minutes = minutesOf(item.label);
        if (minutes < 0) return;
        const x = plot.x + (plot.width * minutes) / (24 * 60);
        parts.push(
          renderDot({ cx: x, cy: y, r: 7, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 2 }),
          renderTextBlock({
            lines: [item.label],
            x,
            y: y - 16,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: DIAGRAM.groupInk,
            anchor: 'middle',
            weight: 600,
          }),
        );
        const note = item.description?.trim();
        if (note) {
          parts.push(
            renderTextBlock({
              lines: [note],
              x,
              y: y + 24,
              fontSize: FONT.archItemMin,
              fontFamily: options.font.latin,
              fontFamilyCjk: options.font.cjk,
              fill: DIAGRAM.cardDescInk,
              anchor: 'middle',
            }),
          );
        }
      });
  });

  return parts.join('');
}

export const routeScheduleDefinition: ChartDefinition<'RouteSchedule'> = {
  type: 'RouteSchedule',
  name: '线路班次表',
  use: '发车时刻安排、班次密度观察、运力排班',
  fields: 'items 的 group 为线路、label 为发车时刻（HH:MM）、description 为班次说明',
  dataShape: 'items',
  render,
};
