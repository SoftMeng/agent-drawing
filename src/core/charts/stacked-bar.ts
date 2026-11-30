import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 堆叠柱状图：每个分类内部各系列相加。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.group ?? item.label))];
  const series = [...new Set(items.map((item) => item.label))];
  const totals = categories.map((category) =>
    series.reduce(
      (sum, seriesName) =>
        sum +
        (items.find((item) => (item.group ?? item.label) === category && item.label === seriesName)
          ?.value ?? 0),
      0,
    ),
  );
  const scale = niceScale(0, Math.max(...totals));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const categoryWidth = plot.width / categories.length;
  const barWidth = Math.max(8, categoryWidth * 0.52);
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  categories.forEach((category, categoryIndex) => {
    const x = plot.x + categoryWidth * (categoryIndex + 0.5) - barWidth / 2;
    let cursor = plot.y + plot.height;
    series.forEach((seriesName, seriesIndex) => {
      const value =
        items.find(
          (item) => (item.group ?? item.label) === category && item.label === seriesName,
        )?.value ?? 0;
      const height = plot.height * (value / span);
      cursor -= height;
      parts.push(
        renderPanel({
          x,
          y: cursor,
          width: barWidth,
          height: Math.max(1, height),
          radius: seriesIndex === series.length - 1 ? { tl: 4, tr: 4, br: 0, bl: 0 } : undefined,
          fill: ctx.color(seriesIndex % 5),
          stroke: theme.primaryColor,
          strokeWidth: options.isHandDrawn ? theme.strokeWidth : 1,
        }),
      );
    });
  });

  parts.push(
    renderCategoryAxis(
      categories.map((_, index) => plot.x + categoryWidth * (index + 0.5)),
      categories,
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const stackedBarDefinition: ChartDefinition<'StackedBar'> = {
  type: 'StackedBar',
  name: '堆叠柱状图',
  use: '分类内部的构成占比',
  fields: 'items 的 group 为分类、label 为系列、value 为数值',
  dataShape: 'items',
  render,
};
