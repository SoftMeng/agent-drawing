import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 名次变化图：同一对象在不同时间点的名次连线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const stages = [...new Set(items.map((item) => item.group?.trim() || '本期'))];
  const subjects = [...new Set(items.map((item) => item.label.trim()))];

  // 每个时间点的名次：数值大的排前面
  const rankOf = new Map<string, number>();
  stages.forEach((stage) => {
    const members = items
      .filter((item) => (item.group?.trim() || '本期') === stage)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    members.forEach((item, index) => rankOf.set(`${stage}|${item.label.trim()}`, index + 1));
  });

  const maxRank = Math.max(...[...rankOf.values()], 1);
  const left = ctx.area.x + 60;
  const right = ctx.area.x + ctx.area.width - 60;
  const top = ctx.area.y + 30;
  const bottom = ctx.area.y + ctx.area.height - 40;
  const step = stages.length > 1 ? (right - left) / (stages.length - 1) : 0;
  const rowHeight = (bottom - top) / Math.max(1, maxRank - 1 || 1);

  const parts: string[] = [ctx.title()];

  // 阶段轴
  stages.forEach((stage, index) => {
    const x = left + step * index;
    parts.push(
      renderTextBlock({
        lines: [stage],
        x,
        y: top - 12,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  subjects.forEach((subject, subjectIndex) => {
    const color = ctx.color(subjectIndex % 6);
    const points = stages
      .map((stage, index) => {
        const rank = rankOf.get(`${stage}|${subject}`);
        if (rank === undefined) return null;
        return { x: left + step * index, y: top + (rank - 1) * rowHeight };
      })
      .filter((point): point is { x: number; y: number } => point !== null);

    if (points.length > 1) {
      parts.push(
        renderPolyline(points, {
          color,
          strokeWidth: 2.2,
          handDrawn: options.isHandDrawn,
          seed: options.seed + subjectIndex,
        }),
      );
    }
    for (const point of points) {
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 4.5,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.5,
        }),
      );
    }

    const last = points[points.length - 1];
    if (!last) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(subject, 90, FONT.archItem)],
        x: last.x + 10,
        y: last.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const bumpChartDefinition: ChartDefinition<'BumpChart'> = {
  type: 'BumpChart',
  name: '名次变化图',
  use: '排名演变、竞争格局、榜单走势',
  fields: 'items 的 label 为对象、group 为时间点、value 为数值（越大名次越前）',
  dataShape: 'items',
  render,
};
