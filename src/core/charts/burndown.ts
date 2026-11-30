import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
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

/** 燃尽图：剩余工作量随天数下降，参考线是起始总量。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const total = Math.max(...items.map((item) => item.value!), 0);
  const scale = niceScale(0, total);
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const step = items.length > 1 ? plot.width / (items.length - 1) : 0;
  const span = scale.max - scale.min || 1;
  const xOf = (index: number) => plot.x + step * index;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const points = items.map((item, index) => ({ x: xOf(index), y: yOf(item.value!) }));
  const color = ctx.color(0);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  // 参考线：起始总量
  parts.push(
    renderLine({
      x1: plot.x,
      y1: yOf(total),
      x2: plot.x + plot.width,
      y2: yOf(total),
      color: theme.mutedColor,
      strokeWidth: 1.2,
      opacity: 0.5,
    }),
  );

  parts.push(
    renderPolyline(
      points.map((point) => ({ x: point.x, y: point.y })),
      {
        color,
        strokeWidth: 2.4,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        sharp: true,
      },
    ),
  );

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

  parts.push(
    renderCategoryAxis(
      items.map((_, index) => xOf(index)),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const burndownDefinition: ChartDefinition<'Burndown'> = {
  type: 'Burndown',
  name: '燃尽图',
  use: '迭代进度、剩余工作量、缺陷收敛',
  fields: 'items 按顺序排列，value 为剩余量',
  dataShape: 'items',
  render,
};
