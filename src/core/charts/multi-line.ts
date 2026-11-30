import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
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

/** 多系列折线图：group 为系列，label 为横轴刻度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.label.trim()))];
  const series = [...new Set(items.map((item) => item.group?.trim() || '数值'))];
  const valueOf = (name: string, category: string) =>
    items.find((item) => item.label.trim() === category && (item.group?.trim() || '数值') === name)
      ?.value ?? 0;

  const values = items.map((item) => item.value!);
  const scale = niceScale(Math.min(...values), Math.max(...values));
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
  const xOf = (index: number) => plot.x + step * index;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  series.forEach((name, seriesIndex) => {
    const color = ctx.color(seriesIndex % 6);
    const points = categories.map((category, index) => ({
      x: xOf(index),
      y: yOf(valueOf(name, category)),
    }));
    if (points.length > 1) {
      parts.push(
        renderPolyline(
          points.map((point) => ({ x: point.x, y: point.y })),
          {
            color,
            strokeWidth: 2.2,
            handDrawn: options.isHandDrawn,
            seed: options.seed + seriesIndex,
            sharp: true,
          },
        ),
      );
    }
    for (const point of points) {
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 4,
          fill: theme.backgroundColor,
          stroke: color,
          strokeWidth: 2,
        }),
      );
    }
  });

  // 图例
  series.forEach((name, index) => {
    const x = ctx.area.x + ctx.area.width - (series.length - index) * 100;
    parts.push(
      renderDot({
        cx: x,
        cy: ctx.area.y - 46,
        r: 4,
        fill: ctx.color(index % 6),
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [name],
        x: x + 10,
        y: ctx.area.y - 42,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'start',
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

export const multiLineDefinition: ChartDefinition<'MultiLine'> = {
  type: 'MultiLine',
  name: '多系列折线图',
  use: '多条趋势对比、指标走势、分组变化',
  fields: 'items 的 label 为横轴刻度、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
