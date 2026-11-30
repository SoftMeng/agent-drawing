import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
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

/** 阶梯图：数值在区间内保持不变。 */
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
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const path: { x: number; y: number }[] = [];
  items.forEach((_, index) => {
    const left = plot.x + step * index;
    const right = left + step;
    const y = yOf(values[index]!);
    path.push({ x: left, y }, { x: right, y });
  });

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  if (path.length > 1) {
    parts.push(
      renderPolyline(path, {
        color: theme.primaryColor,
        strokeWidth: 2,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        sharp: true,
      }),
    );
  }
  items.forEach((item, index) => {
    parts.push(
      renderDot({
        cx: plot.x + step * (index + 0.5),
        cy: yOf(values[index]!),
        r: 4,
        fill: theme.primaryColor,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      items.map((_, index) => plot.x + step * (index + 0.5)),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const stepLineDefinition: ChartDefinition<'StepLine'> = {
  type: 'StepLine',
  name: '阶梯图',
  use: '区间内保持不变的累计量',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
