import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { renderLegend } from './legend-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 累积分布图（ECDF）：x 轴是观测值，y 轴是「不超过该值」的比例。
 * 读分布差异比读直方图更快，也天然适合比较两个总体。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const series = [...new Set(items.map((item) => item.group?.trim() || '全部'))].map((group) => ({
    group,
    values: items
      .filter((item) => (item.group?.trim() || '全部') === group)
      .map((item) => item.value!)
      .sort((a, b) => a - b),
  }));

  const scale = niceScale(
    Math.min(...items.map((item) => item.value!)),
    Math.max(...items.map((item) => item.value!)),
  );
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const plot = {
    x: ctx.area.x,
    y: ctx.area.y + (series.length > 1 ? 34 : 0),
    width: ctx.area.width,
    height: ctx.area.height - (series.length > 1 ? 34 : 0) - FONT.axisLabel * 2.4,
  };
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + (plot.width * (value - scale.min)) / span;
  const yOf = (percent: number) => plot.y + plot.height * (1 - percent / 100);

  const parts: string[] = [ctx.title()];

  if (series.length > 1) {
    parts.push(
      renderLegend(
        series.map((entry, index) => ({ label: entry.group, color: ctx.color(index % 6) })),
        { x: ctx.area.x, y: ctx.area.y - 22, font, ink: theme.mutedColor, metrics: ctx.metrics },
      ),
    );
  }

  // 网格：横线标百分比
  for (const percent of [0, 25, 50, 75, 100]) {
    parts.push(
      renderTextBlock({
        lines: [`${percent}%`],
        x: plot.x - 8,
        y: yOf(percent) + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'end',
        opacity: 0.6,
      }),
    );
  }

  series.forEach((entry, index) => {
    const total = entry.values.length;
    const points = entry.values.map((value, pointIndex) => ({
      x: xOf(value),
      y: yOf(((pointIndex + 1) / total) * 100),
    }));
    parts.push(
      renderPolyline(points, {
        color: ctx.color(index % 6),
        strokeWidth: 2,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        sharp: true,
      }),
    );
  });

  parts.push(renderBottomAxis(scale, plot, style));
  return parts.join('');
}

export const ecdfDefinition: ChartDefinition<'ECDF'> = {
  type: 'ECDF',
  name: '累积分布图',
  use: '两个总体的分布差异、分位数定位、到达率分析',
  fields: 'items 的 value 为观测值、group 为系列',
  dataShape: 'items',
  render,
};
