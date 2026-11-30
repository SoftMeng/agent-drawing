import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { shade } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 话题漂移：每个话题一条线，线与线的交叉就是话题重心的迁移。
 * 舆论风向、搜索热点的更替，看线怎么走。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const times: string[] = [];
  const topics: string[] = [];
  for (const item of items) {
    if (!times.includes(item.label)) times.push(item.label);
    const topic = item.group?.trim() || '默认';
    if (!topics.includes(topic)) topics.push(topic);
  }
  const values = new Map<string, number[]>();
  for (const topic of topics) values.set(topic, new Array(times.length).fill(0));
  for (const item of items) {
    const topic = item.group?.trim() || '默认';
    const index = times.indexOf(item.label);
    if (index >= 0) values.get(topic)![index] = item.value!;
  }

  const maxValue = Math.max(...items.map((item) => item.value!), 1);
  const labelBand = FONT.archItem * 2;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand - FONT.archItem * 1.6;
  const stepX = times.length > 1 ? ctx.area.width / (times.length - 1) : 0;

  const parts: string[] = [ctx.title()];

  topics.forEach((topic, topicIndex) => {
    const color = shade(ctx.color(topicIndex % 6), 0.34);
    const series = values.get(topic)!;
    const points = series.map((value, index) => ({
      x: ctx.area.x + stepX * index,
      y: plotTop + plotHeight - (value / maxValue) * plotHeight,
    }));

    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 2.2,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + topicIndex,
      }),
    );

    points.forEach((point) => {
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 3.5,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.2,
        }),
      );
    });

    // 线尾标出话题名
    const last = points[points.length - 1];
    if (last) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(topic, 90, FONT.archItem)],
          x: last.x,
          y: last.y - 12,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: color,
          anchor: 'end',
          weight: 700,
          halo: theme.backgroundColor,
        }),
      );
    }
  });

  // 时间轴：首尾各标一个
  parts.push(
    renderTextBlock({
      lines: [times[0] ?? ''],
      x: ctx.area.x,
      y: ctx.area.y + ctx.area.height - 4,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      opacity: 0.8,
    }),
    renderTextBlock({
      lines: [times[times.length - 1] ?? ''],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + ctx.area.height - 4,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      opacity: 0.8,
    }),
  );

  return parts.join('');
}

export const topicDriftDefinition: ChartDefinition<'TopicDrift'> = {
  type: 'TopicDrift',
  name: '话题漂移',
  use: '话题更替、热度迁移、舆论风向',
  fields: 'items 的 label 为时间点、group 为话题、value 为热度',
  dataShape: 'items',
  render,
};
