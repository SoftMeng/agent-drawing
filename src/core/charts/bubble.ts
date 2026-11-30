import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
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
import { FONT, SPACE } from '../design/tokens.js';

/** 气泡图：位置表示两个维度，气泡大小表示第三个量级。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
  const maxValue = Math.max(...values, 0) || 1;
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
  const step = plot.width / items.length;
  const span = scale.max - scale.min || 1;

  const points = items.map((item, index) => ({
    x: plot.x + step * (index + 0.5),
    y: plot.y + plot.height * (1 - (values[index]! - scale.min) / span),
    value: values[index]!,
    item,
  }));

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  points.forEach((point, index) => {
    const r = 8 + 26 * Math.sqrt(Math.max(0, point.value) / maxValue);
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r,
        fill: ctx.color(index % 5),
        opacity: 0.42,
      }),
    );
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r,
        fill: 'none',
        stroke: ctx.color(index % 5),
        strokeWidth: 1.4,
        opacity: 0.9,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [point.item.label],
        x: point.x,
        y: point.y + r + 16,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map(() => ''),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const bubbleDefinition: ChartDefinition<'Bubble'> = {
  type: 'Bubble',
  name: '气泡图',
  use: '量级差异明显的分布与构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
