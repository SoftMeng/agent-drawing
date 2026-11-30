import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { density } from './dist-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 山脊图：每个分类一条密度曲线，向上隆起并与上一条轻微重叠。
 * 多个分布叠在一起看，峰位与峰高一目了然。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || item.label.trim()))];
  const series = groups.map((group) => ({
    group,
    values: items
      .filter((item) => (item.group?.trim() || item.label.trim()) === group)
      .map((item) => item.value!),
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

  const labelHeight = FONT.archItem * 1.6;
  const labelWidth = Math.min(
    150,
    Math.max(...series.map((entry) => ctx.metrics.width(entry.group, FONT.archItem))) + SPACE.lg,
  );
  const plot = {
    x: ctx.area.x + labelWidth,
    y: ctx.area.y + labelHeight,
    width: ctx.area.width - labelWidth,
    height: ctx.area.height - labelHeight - FONT.axisLabel * 2.2,
  };
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + (plot.width * (value - scale.min)) / span;
  const rowHeight = plot.height / series.length;
  // 高度取全部系列里最高的密度峰，各脊等高才可比
  const peaks = series.map((entry) => {
    const curve = density(entry.values, 48, { min: scale.min, max: scale.max });
    return Math.max(...curve.map((point) => point.weight), 1e-6);
  });
  const maxPeak = Math.max(...peaks, 1e-6);

  const parts: string[] = [ctx.title()];

  // 从下往上画：后画的脊压在前一脊上，形成层叠感
  for (let index = series.length - 1; index >= 0; index -= 1) {
    const entry = series[index]!;
    const curve = density(entry.values, 48, { min: scale.min, max: scale.max });
    const baseY = plot.y + rowHeight * (index + 1);
    const height = rowHeight * 0.95;
    const points = curve.map((point) => ({
      x: xOf(point.value),
      y: baseY - (point.weight / maxPeak) * height,
    }));

    parts.push(
      renderPolygon({
        points: [...points, { x: points[points.length - 1]!.x, y: baseY }, { x: points[0]!.x, y: baseY }],
        fill: ctx.color(index % 6),
        stroke: 'none',
        opacity: 0.42,
      }),
    );
  }

  series.forEach((entry, index) => {
    parts.push(
      renderTextBlock({
        lines: [truncateText(entry.group, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: plot.y + rowHeight * (index + 1) - FONT.archItem * 0.4,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );
  });

  parts.push(renderBottomAxis(scale, plot, style));
  return parts.join('');
}

export const ridgelineDefinition: ChartDefinition<'Ridgeline'> = {
  type: 'Ridgeline',
  name: '山脊图',
  use: '多组分布叠加对比、峰位与峰高识别',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
