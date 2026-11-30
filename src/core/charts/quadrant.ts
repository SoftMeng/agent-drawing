import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 象限图：两个维度把条目分到四个象限。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const { theme, font } = options;
  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const xScale = niceScale(Math.min(...xs, 0), Math.max(...xs, 0));
  const yScale = niceScale(Math.min(...ys, 0), Math.max(...ys, 0));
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
  const zeroX = xOf(0);
  const zeroY = yOf(0);

  const parts: string[] = [ctx.title()];

  // 象限底色：右上为优，左下为慎
  parts.push(
    renderPanel({
      x: zeroX,
      y: plot.y,
      width: Math.max(0, plot.x + plot.width - zeroX),
      height: Math.max(0, zeroY - plot.y),
      radius: 6,
      fill: tint(theme.primaryColor, 0.96),
      stroke: 'none',
    }),
  );

  parts.push(
    renderLine({
      x1: zeroX,
      y1: plot.y,
      x2: zeroX,
      y2: plot.y + plot.height,
      color: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.45,
    }),
  );
  parts.push(
    renderLine({
      x1: plot.x,
      y1: zeroY,
      x2: plot.x + plot.width,
      y2: zeroY,
      color: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.45,
    }),
  );

  items.forEach((item, index) => {
    const color = ctx.color(index % 6);
    parts.push(
      renderDot({
        cx: xOf(item.value!),
        cy: yOf(item.secondary!),
        r: 6,
        fill: color,
        opacity: 0.85,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 90, FONT.axisLabel)],
        x: xOf(item.value!),
        y: yOf(item.secondary!) - 12,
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

  parts.push(renderBottomAxis(xScale, plot, style));
  parts.push(
    renderRowAxis(
      yScale.ticks.map((tick) => ({
        y: yOf(tick),
        label: formatTick(tick),
      })),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const quadrantDefinition: ChartDefinition<'Quadrant'> = {
  type: 'Quadrant',
  name: '象限图',
  use: '双维度定位、优先级矩阵、资源投放',
  fields: 'items 的 value 为横轴、secondary 为纵轴',
  dataShape: 'items',
  render,
};
