import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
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

/** 散点图：两个数值之间的关系。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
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
    item,
  }));

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  points.forEach((point) => {
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r: 5,
        fill: theme.primaryColor,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r: 5,
        fill: 'none',
        stroke: theme.primaryColor,
        strokeWidth: 1,
        opacity: 0.18,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const scatterDefinition: ChartDefinition<'Scatter'> = {
  type: 'Scatter',
  name: '散点图',
  use: '两个数值之间的相关关系',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
