import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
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

/** 五数概括：最小值、四分位、中位数、最大值。 */
function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const position = (sorted.length - 1) * q;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower]! + (sorted[upper]! - sorted[lower]!) * (position - lower);
}

/** 箱线图：每个分类的分布与离群点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const stats = groups.map((group) => {
    const sorted = items
      .filter((item) => (item.group ?? item.label) === group)
      .map((item) => item.value!)
      .sort((a, b) => a - b);
    const q1 = quantile(sorted, 0.25);
    const median = quantile(sorted, 0.5);
    const q3 = quantile(sorted, 0.75);
    const iqr = q3 - q1;
    const low = Math.max(sorted[0] ?? q1, q1 - 1.5 * iqr);
    const high = Math.min(sorted[sorted.length - 1] ?? q3, q3 + 1.5 * iqr);
    const outliers = sorted.filter((value) => value < low || value > high);
    return { group, q1, median, q3, low, high, outliers };
  });

  const bounds = stats.flatMap((stat) => [stat.low, stat.high]);
  const scale = niceScale(Math.min(...bounds), Math.max(...bounds));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.width / groups.length;
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  stats.forEach((stat, index) => {
    const x = plot.x + slot * (index + 0.5);
    const boxWidth = Math.min(64, slot * 0.42);
    const top = yOf(stat.q3);
    const bottom = yOf(stat.q1);

    parts.push(
      renderLine({
        x1: x,
        y1: yOf(stat.high),
        x2: x,
        y2: yOf(stat.low),
        color: theme.mutedColor,
        strokeWidth: 1,
        opacity: 0.7,
      }),
    );
    parts.push(
      renderPanel({
        x: x - boxWidth / 2,
        y: top,
        width: boxWidth,
        height: Math.max(2, bottom - top),
        radius: 3,
        fill: ctx.color(0),
        stroke: theme.primaryColor,
        strokeWidth: 1.2,
      }),
    );
    parts.push(
      renderLine({
        x1: x - boxWidth / 2,
        y1: yOf(stat.median),
        x2: x + boxWidth / 2,
        y2: yOf(stat.median),
        color: theme.primaryColor,
        strokeWidth: 2,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      stats.map((_, index) => plot.x + slot * (index + 0.5)),
      stats.map((stat) => stat.group),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const boxPlotDefinition: ChartDefinition<'BoxPlot'> = {
  type: 'BoxPlot',
  name: '箱线图',
  use: '多个分类的分布对比与离群点',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
