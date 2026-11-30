import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 气泡散点图：位置两维，气泡大小第三维。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const { theme, font } = options;
  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const sizes = items.map((item) => item.secondary ?? 0);
  const maxSize = Math.max(...sizes, 1);

  const xScale = niceScale(Math.min(...xs), Math.max(...xs));
  const yScale = niceScale(Math.min(...ys), Math.max(...ys));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...yScale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const xSpan = xScale.max - xScale.min || 1;
  const ySpan = yScale.max - yScale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - xScale.min) / xSpan);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - yScale.min) / ySpan);

  const parts: string[] = [ctx.title(), renderValueAxis(yScale, plot, style)];

  items.forEach((item, index) => {
    const color = ctx.color(index % 6);
    const radius = 10 + 34 * Math.sqrt(Math.max(0, item.secondary ?? 0) / maxSize);
    const cx = xOf(item.value!);
    const cy = yOf(item.secondary!);
    parts.push(
      renderDot({
        cx,
        cy,
        r: radius,
        fill: color,
        opacity: 0.28,
      }),
    );
    parts.push(
      renderDot({
        cx,
        cy,
        r: radius,
        fill: 'none',
        stroke: color,
        strokeWidth: 1.4,
        opacity: 0.9,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, radius * 1.8, FONT.axisLabel)],
        x: cx,
        y: cy + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: '#ffffff',
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      items.map((item) => xOf(item.value!)),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const bubbleScatterDefinition: ChartDefinition<'BubbleScatter'> = {
  type: 'BubbleScatter',
  name: '气泡散点图',
  use: '三维度对比、规模与位置同时观察',
  fields: 'items 的 value 为横轴、secondary 为纵轴与气泡大小',
  dataShape: 'items',
  render,
};
