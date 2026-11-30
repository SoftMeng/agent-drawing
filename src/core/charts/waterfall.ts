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
import { FONT, SPACE } from '../design/tokens.js';
import { tint } from '../util/color.js';

/** 瀑布图：逐项增减，末项为累计。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  let running = 0;
  const steps = items.map((item) => {
    const value = item.value!;
    const from = running;
    running += value;
    return { item, value, from, to: running };
  });

  const scale = niceScale(
    Math.min(0, ...steps.map((step) => step.from)),
    Math.max(0, ...steps.map((step) => step.to)),
  );
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);

  const stepWidth = plot.width / steps.length;
  const barWidth = Math.max(8, stepWidth * 0.56);
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  steps.forEach((step, index) => {
    const x = plot.x + stepWidth * (index + 0.5) - barWidth / 2;
    const top = Math.min(yOf(step.from), yOf(step.to));
    const height = Math.max(2, Math.abs(yOf(step.to) - yOf(step.from)));
    const positive = step.value >= 0;
    const accent = positive ? theme.primaryColor : theme.dangerColor;
    parts.push(
      renderPanel({
        x,
        y: top,
        width: barWidth,
        height,
        radius: 3,
        fill: tint(accent, 0.84),
        stroke: accent,
        strokeWidth: options.isHandDrawn ? theme.strokeWidth : 1.2,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [`${positive ? '+' : ''}${formatTick(step.value)}`],
        x: x + barWidth / 2,
        y: top - 8,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      steps.map((_, index) => plot.x + stepWidth * (index + 0.5)),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const waterfallDefinition: ChartDefinition<'Waterfall'> = {
  type: 'Waterfall',
  name: '瀑布图',
  use: '增减项如何累积成总量',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
