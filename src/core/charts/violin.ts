import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 小提琴图：每个分类的分布形状，宽度即该处的密度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const series = groups.map((group) => ({
    group,
    values: items
      .filter((item) => (item.group ?? item.label) === group)
      .map((item) => item.value!)
      .sort((a, b) => a - b),
  }));

  const bounds = series.flatMap((entry) => entry.values);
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
  const slot = plot.width / series.length;
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  series.forEach((entry, index) => {
    const x = plot.x + slot * (index + 0.5);
    const maxHalf = Math.min(70, slot * 0.36);
    const values = entry.values;

    // 核密度估计：高斯核带宽取 Silverman 经验值
    const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
    const variance =
      values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length);
    const sigma = Math.sqrt(variance) || 1;
    const bandwidth = Math.max(1e-3, 1.06 * sigma * values.length ** -0.2);
    const samples = 48;
    const low = values[0]! - bandwidth * 1.5;
    const high = values[values.length - 1]! + bandwidth * 1.5;
    const step = (high - low) / (samples - 1 || 1);
    const density: { value: number; weight: number }[] = [];
    for (let i = 0; i < samples; i += 1) {
      const point = low + step * i;
      const weight = values.reduce(
        (sum, value) => sum + Math.exp(-((point - value) ** 2) / (2 * bandwidth * bandwidth)),
        0,
      );
      density.push({ value: point, weight });
    }
    const peak = Math.max(...density.map((entry) => entry.weight), 1e-6);

    const right = density.map((entry) => ({
      x: x + (entry.weight / peak) * maxHalf,
      y: yOf(entry.value),
    }));
    const left = density
      .map((entry) => ({ x: x - (entry.weight / peak) * maxHalf, y: yOf(entry.value) }))
      .reverse();

    parts.push(
      renderPolygon({
        points: [...right, ...left],
        fill: ctx.color(index % 6),
        stroke: 'none',
        opacity: 0.55,
      }),
    );

    for (const value of values) {
      parts.push(
        renderDot({
          cx: x,
          cy: yOf(value),
          r: 2.6,
          fill: theme.primaryColor,
          opacity: 0.75,
        }),
      );
    }
  });

  parts.push(
    renderCategoryAxis(
      series.map((_, index) => plot.x + slot * (index + 0.5)),
      series.map((entry) => entry.group),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const violinDefinition: ChartDefinition<'Violin'> = {
  type: 'Violin',
  name: '小提琴图',
  use: '多个分类的分布形态对比',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
