import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 哑铃图：每个分类两个端点之间的差距。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const rows = groups
    .map((group) => {
      const values = items
        .filter((item) => (item.group ?? item.label) === group)
        .map((item) => item.value!)
        .sort((a, b) => a - b);
      return { group, low: values[0] ?? 0, high: values[values.length - 1] ?? 0 };
    })
    .filter((row) => row.high > row.low);

  const bounds = rows.flatMap((row) => [row.low, row.high]);
  const scale = niceScale(Math.min(...bounds), Math.max(...bounds));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...rows.map((row) => measureText(row.group, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.height / Math.max(1, rows.length);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  rows.forEach((row, index) => {
    const y = plot.y + slot * (index + 0.5);
    parts.push(
      renderLine({
        x1: xOf(row.low),
        y1: y,
        x2: xOf(row.high),
        y2: y,
        color: theme.mutedColor,
        strokeWidth: 2.4,
        opacity: 0.55,
      }),
    );
    parts.push(
      renderDot({
        cx: xOf(row.low),
        cy: y,
        r: 5,
        fill: theme.backgroundColor,
        stroke: ctx.color(0),
        strokeWidth: 2,
      }),
    );
    parts.push(
      renderDot({
        cx: xOf(row.high),
        cy: y,
        r: 5,
        fill: ctx.color(0),
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );
  });

  parts.push(
    renderRowAxis(
      rows.map((row, index) => ({ y: plot.y + slot * (index + 0.5), label: row.group })),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const dumbbellDefinition: ChartDefinition<'Dumbbell'> = {
  type: 'Dumbbell',
  name: '哑铃图',
  use: '两期对比、前后变化、差距一览',
  fields: 'items 的 group 为分类、value 为数值，同组至少两项',
  dataShape: 'items',
  render,
};
