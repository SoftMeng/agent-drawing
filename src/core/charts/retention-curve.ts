import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { shade } from '../util/color.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 留存曲线：每个队列一条留存衰减曲线。
 * 用户留下来多少、第几天开始流失，曲线形状说了算。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const periods: string[] = [];
  const cohorts: string[] = [];
  for (const item of items) {
    if (!periods.includes(item.label)) periods.push(item.label);
    const cohort = item.group?.trim() || '整体';
    if (!cohorts.includes(cohort)) cohorts.push(cohort);
  }
  const values = new Map<string, number[]>();
  for (const cohort of cohorts) values.set(cohort, new Array(periods.length).fill(0));
  for (const item of items) {
    const cohort = item.group?.trim() || '整体';
    const index = periods.indexOf(item.label);
    if (index >= 0) values.get(cohort)![index] = item.value!;
  }

  const maxValue = Math.max(...items.map((item) => item.value!), 1);
  const labelBand = FONT.archItem * 2;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand - FONT.archItem * 1.6;
  const stepX = periods.length > 1 ? ctx.area.width / (periods.length - 1) : 0;

  const parts: string[] = [ctx.title()];

  cohorts.forEach((cohort, cohortIndex) => {
    const color = shade(ctx.color(cohortIndex % 6), 0.34);
    const series = values.get(cohort)!;
    const points = series.map((value, index) => ({
      x: ctx.area.x + stepX * index,
      y: plotTop + plotHeight - (value / maxValue) * plotHeight,
    }));

    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 2.4,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + cohortIndex,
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

    const last = points[points.length - 1];
    if (last) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(cohort, 90, FONT.archItem)],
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

  parts.push(
    renderTextBlock({
      lines: [periods[0] ?? ''],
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
      lines: [periods[periods.length - 1] ?? ''],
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

export const retentionCurveDefinition: ChartDefinition<'RetentionCurve'> = {
  type: 'RetentionCurve',
  name: '留存曲线',
  use: '留存衰减、队列留存、用户流失时点',
  fields: 'items 的 label 为周期、group 为队列、value 为留存率',
  dataShape: 'items',
  render,
};
