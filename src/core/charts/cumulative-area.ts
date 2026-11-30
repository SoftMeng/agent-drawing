import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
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

/** 累积面积图：按顺序把数值累加，看总量怎么堆起来。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const cumulative: number[] = [];
  let running = 0;
  for (const item of items) {
    running += item.value!;
    cumulative.push(running);
  }

  const scale = niceScale(0, running);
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

  const points = items.map((item, index) => ({ x: xOf(index), y: yOf(cumulative[index]!) }));
  const color = ctx.color(0);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  parts.push(
    renderPolygon({
      points: [
        ...points,
        { x: points[points.length - 1]!.x, y: yOf(scale.min) },
        { x: points[0]!.x, y: yOf(scale.min) },
      ],
      fill: color,
      stroke: 'none',
      opacity: 0.28,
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

export const cumulativeAreaDefinition: ChartDefinition<'CumulativeArea'> = {
  type: 'CumulativeArea',
  name: '累积面积图',
  use: '总量堆积、累计贡献、规模增长',
  fields: 'items 按顺序排列，value 为增量',
  dataShape: 'items',
  render,
};
