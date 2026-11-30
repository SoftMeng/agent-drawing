import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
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
import { FONT, SPACE } from '../design/tokens.js';

/** 帕累托图：按值降序的柱 + 累计占比曲线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items
    .filter((item) => typeof item.value === 'number')
    .sort((a, b) => b.value! - a.value!);
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const total = values.reduce((sum, value) => sum + value, 0) || 1;
  const scale = niceScale(0, Math.max(...values));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => ctx.metrics.width(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.width / items.length;
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  let running = 0;
  const cumulative: { x: number; y: number }[] = [];
  items.forEach((item, index) => {
    const value = item.value!;
    running += value;
    const x = plot.x + slot * (index + 0.5);
    const height = plot.height * (value / span);
    parts.push(
      renderPanel({
        x: x - slot * 0.28,
        y: plot.y + plot.height - height,
        width: slot * 0.56,
        height: Math.max(2, height),
        radius: { tl: 3, tr: 3, br: 0, bl: 0 },
        fill: ctx.color(0),
        stroke: theme.primaryColor,
        strokeWidth: 1,
      }),
    );
    cumulative.push({ x, y: plot.y + plot.height * (1 - running / total) });
  });

  if (cumulative.length > 1) {
    parts.push(
      renderPolyline(cumulative, {
        color: theme.dangerColor,
        strokeWidth: 1.8,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        sharp: true,
      }),
    );
  }
  for (const point of cumulative) {
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r: 3,
        fill: theme.dangerColor,
        stroke: theme.backgroundColor,
        strokeWidth: 1,
      }),
    );
  }

  parts.push(
    renderCategoryAxis(
      cumulative.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  // 右轴：累计占比 0-100%，读者才知道那条线是百分比
  for (const tick of [0, 50, 100]) {
    parts.push(
      renderTextBlock({
        lines: [`${tick}%`],
        x: plot.x + plot.width + 10,
        y: plot.y + plot.height * (1 - tick / 100) + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.dangerColor,
        anchor: 'start',
        opacity: 0.7,
      }),
    );
  }

  return parts.join('');
}

export const paretoDefinition: ChartDefinition<'Pareto'> = {
  type: 'Pareto',
  name: '帕累托图',
  use: '少数原因造成多数结果',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
