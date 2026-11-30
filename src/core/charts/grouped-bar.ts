import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { renderLegend } from './legend-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 分组柱状图：同一分类下并排比较多个系列。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.group ?? item.label))];
  const series = [...new Set(items.map((item) => item.label))];
  const valueOf = (category: string, seriesName: string) =>
    items.find((item) => (item.group ?? item.label) === category && item.label === seriesName)?.value ?? 0;
  const values = items.map((item) => item.value!);
  const scale = niceScale(Math.min(...values, 0), Math.max(...values, 0));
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
  const barGap = 4;
  const barWidth = Math.max(6, (categoryWidth * 0.62 - barGap * (series.length - 1)) / series.length);
  const groupWidth = barWidth * series.length + barGap * (series.length - 1);
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  categories.forEach((category, categoryIndex) => {
    const left = plot.x + categoryWidth * (categoryIndex + 0.5) - groupWidth / 2;
    series.forEach((seriesName, seriesIndex) => {
      const value = valueOf(category, seriesName);
      const height = plot.height * (value - scale.min) / span;
      const y = plot.y + plot.height - height;
      parts.push(
        renderPanel({
          x: left + seriesIndex * (barWidth + barGap),
          y,
          width: barWidth,
          height: Math.max(2, height),
          radius: { tl: 4, tr: 4, br: 0, bl: 0 },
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

  // 图例：系列名与颜色对照
  parts.push(
    renderLegend(
      series.map((name, index) => ({ label: name, color: ctx.color(index % 5) })),
      { x: plot.x, y: plot.y - 9, font, ink: theme.mutedColor },
    ),
  );

  return parts.join('');
}

export const groupedBarDefinition: ChartDefinition<'GroupedBar'> = {
  type: 'GroupedBar',
  name: '分组柱状图',
  use: '同一分类下多个系列的横向比较',
  fields: 'items 的 group 为分类、label 为系列、value 为数值',
  dataShape: 'items',
  render,
};
