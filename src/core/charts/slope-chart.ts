import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import { niceScale } from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 斜率图：两个时点之间的排名变化。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length < 2) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const periods = [...new Set(items.map((item) => item.label))];
  if (periods.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const scale = niceScale(Math.min(...values), Math.max(...values));
  const span = scale.max - scale.min || 1;

  const labelWidth = Math.max(...groups.map((group) => measureText(group, FONT.axisLabel))) + SPACE.md;
  const plotWidth = ctx.area.width - labelWidth - SPACE.xl;
  const columnX = periods.map((_, index) => ctx.area.x + labelWidth + (plotWidth * (index + 0.5)) / periods.length);
  const yOf = (value: number) =>
    ctx.area.y + ctx.area.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title()];
  groups.forEach((group, groupIndex) => {
    const points = periods.map((period, index) => ({
      x: columnX[index]!,
      y: yOf(items.find((item) => (item.group ?? item.label) === group && item.label === period)?.value ?? 0),
    }));
    const color = ctx.color(groupIndex % 5);
    if (points.length > 1) {
      parts.push(
        renderPolyline(points, {
          color,
          strokeWidth: 2,
          handDrawn: options.isHandDrawn,
          seed: options.seed + groupIndex,
          sharp: true,
        }),
      );
    }
    for (const point of points) {
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 4,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.5,
        }),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [group],
        x: ctx.area.x,
        y: yOf(items.find((item) => (item.group ?? item.label) === group && item.label === periods[0])?.value ?? 0),
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'start',
      }),
    );
  });

  periods.forEach((period, index) => {
    parts.push(
      renderTextBlock({
        lines: [period],
        x: columnX[index]!,
        y: ctx.area.y + ctx.area.height + FONT.axisLabel * 1.6,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const slopeChartDefinition: ChartDefinition<'SlopeChart'> = {
  type: 'SlopeChart',
  name: '斜率图',
  use: '两个时点之间的排名与增减变化',
  fields: 'items 的 group 为主体、label 为时点、value 为数值',
  dataShape: 'items',
  render,
};
