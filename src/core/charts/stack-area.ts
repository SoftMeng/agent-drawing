import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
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

/** 堆叠面积图：各系列叠在一起，总量即轮廓。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.label.trim()))];
  const series = [...new Set(items.map((item) => item.group?.trim() || '总量'))];
  const valueOf = (seriesName: string, category: string) =>
    items.find(
      (item) => item.label.trim() === category && (item.group?.trim() || '总量') === seriesName,
    )?.value ?? 0;

  const totals = categories.map((category) =>
    series.reduce((sum, name) => sum + valueOf(name, category), 0),
  );
  const scale = niceScale(0, Math.max(...totals, 1));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const step = categories.length > 1 ? plot.width / (categories.length - 1) : 0;
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);
  const xOf = (index: number) => plot.x + step * index;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  // 自下而上叠：每层的上沿是下沿加上本系列
  const bottoms = categories.map(() => scale.min);
  series.forEach((name, seriesIndex) => {
    const color = ctx.color(seriesIndex % 6);
    const top = categories.map((category, index) => {
      const value = bottoms[index]! + valueOf(name, category);
      bottoms[index] = value;
      return value;
    });
    const points = categories.map((category, index) => ({ x: xOf(index), y: yOf(top[index]!) }));
    const lower = categories
      .map((_, index) => ({
        x: xOf(index),
        y: yOf(
          top[index]! - valueOf(name, categories[index]!),
        ),
      }))
      .reverse();
    parts.push(
      renderPolygon({
        points: [...points, ...lower],
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.85,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      categories.map((_, index) => xOf(index)),
      categories,
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const stackAreaDefinition: ChartDefinition<'StackArea'> = {
  type: 'StackArea',
  name: '堆叠面积图',
  use: '构成随时间的变化、总量与结构',
  fields: 'items 的 label 为时间点、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
