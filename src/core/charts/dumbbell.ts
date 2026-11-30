import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderLegend } from './legend-kit.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 哑铃图：每个分类两个端点之间的差距。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || item.label.trim()))];
  const rows = groups
    .map((group) => {
      const entries = items
        .filter((item) => (item.group?.trim() || item.label.trim()) === group)
        .map((item) => ({ label: item.label.trim(), value: item.value! }))
        .sort((a, b) => a.value - b.value);
      return { group, entries };
    })
    .filter((row) => row.entries.length >= 2 && row.entries[0]!.value !== row.entries[1]!.value);

  if (rows.length === 0) return '';

  // 系列名：条目标签与分类不同才当系列，否则是「低 / 高」两端
  const named = new Set<string>();
  for (const item of items) {
    const label = item.label.trim();
    const group = item.group?.trim() || label;
    if (label !== group) named.add(label);
  }
  const series = named.size >= 2 ? [...named] : ['低', '高'];
  const colorOf = new Map(series.map((name, index) => [name, ctx.color(index)]));

  const bounds = rows.flatMap((row) => [row.entries[0]!.value, row.entries[1]!.value]);
  const scale = niceScale(Math.min(...bounds), Math.max(...bounds));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...rows.map((row) => ctx.metrics.width(row.group, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  // 行高封顶并整体居中：哑铃图不该摊满整幅画布
  const slot = Math.min(64, plot.height / rows.length);
  const rowsHeight = slot * rows.length;
  const listTop = plot.y + (plot.height - rowsHeight) / 2;
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);

  const parts: string[] = [
    ctx.title(),
    renderLegend(
      series.map((name) => ({ label: name, color: colorOf.get(name)! })),
      { x: ctx.area.x, y: ctx.area.y - 30, font, ink: theme.mutedColor, metrics: ctx.metrics },
    ),
    renderBottomAxis(scale, plot, style),
  ];

  rows.forEach((row, index) => {
    const y = listTop + slot * (index + 0.5);
    const low = row.entries[0]!;
    const high = row.entries[1]!;
    const lowName = named.has(low.label) ? low.label : series[0]!;
    const highName = named.has(high.label) ? high.label : series[1]!;

    parts.push(
      renderLine({
        x1: xOf(low.value),
        y1: y,
        x2: xOf(high.value),
        y2: y,
        color: theme.mutedColor,
        strokeWidth: 2.4,
        opacity: 0.55,
      }),
    );
    parts.push(
      renderDot({
        cx: xOf(low.value),
        cy: y,
        r: 5.5,
        fill: theme.backgroundColor,
        stroke: colorOf.get(lowName)!,
        strokeWidth: 2.4,
      }),
    );
    parts.push(
      renderDot({
        cx: xOf(high.value),
        cy: y,
        r: 5.5,
        fill: colorOf.get(highName)!,
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );
  });

  parts.push(
    renderRowAxis(
      rows.map((row, index) => ({ y: listTop + slot * (index + 0.5), label: row.group })),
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
