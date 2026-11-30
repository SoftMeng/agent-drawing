import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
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

/** 棒棒糖图：细杆 + 端点，比柱状图更轻。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
  const scale = niceScale(Math.min(...values, 0), Math.max(...values));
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
  const baseY = plot.y + plot.height;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  const points = items.map((item, index) => {
    const x = plot.x + step * (index + 0.5);
    const y = plot.y + plot.height * (1 - (values[index]! - scale.min) / span);
    return { x, y, item };
  });

  for (const point of points) {
    parts.push(
      renderLine({
        x1: point.x,
        y1: baseY,
        x2: point.x,
        y2: point.y,
        color: theme.primaryColor,
        strokeWidth: 1.6,
        opacity: 0.35,
      }),
    );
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
      renderTextBlock({
        lines: [formatTick(values[items.indexOf(point.item)]!)],
        x: point.x,
        y: point.y - 12,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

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

export const lollipopDefinition: ChartDefinition<'Lollipop'> = {
  type: 'Lollipop',
  name: '棒棒糖图',
  use: '数值比较但要轻盈的场合',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
