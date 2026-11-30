import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import {
  centeredRowTop,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 对标图：条形是实际值，竖线是同组平均。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || '整体'))];
  const averageOf = (group: string) => {
    const members = items.filter((item) => (item.group?.trim() || '整体') === group);
    return members.reduce((sum, item) => sum + item.value!, 0) / Math.max(1, members.length);
  };

  const max = Math.max(...items.map((item) => item.value!), ...groups.map(averageOf), 1);
  const scale = niceScale(0, max);
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...items.map((item) => measureText(item.label, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const barHeight = Math.min(22, plot.height / Math.max(1, items.length) * 0.42);
  const slot = Math.min(plot.height / Math.max(1, items.length), barHeight * 2.2);
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  const rowTop = centeredRowTop(plot, items.length, slot);
  items.forEach((item, index) => {
    const y = rowTop + slot * index + (slot - barHeight) / 2;
    const group = item.group?.trim() || '整体';
    const average = averageOf(group);
    const color = item.value! >= average ? ctx.color(0) : theme.dangerColor;

    parts.push(
      renderPanel({
        x: plot.x,
        y,
        width: Math.max(2, (item.value! / span) * plot.width),
        height: barHeight,
        radius: 4,
        fill: color,
        stroke: 'none',
        opacity: 0.88,
      }),
    );

    const averageX = plot.x + (average / span) * plot.width;
    parts.push(
      renderLine({
        x1: averageX,
        y1: y - 4,
        x2: averageX,
        y2: y + barHeight + 4,
        color: DIAGRAM.cardInk,
        strokeWidth: 1.6,
        opacity: 0.65,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.axisLabel)],
        x: plot.x - 12,
        y: y + barHeight / 2 + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'end',
        opacity: 0.85,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: plot.x + (item.value! / span) * plot.width + 8,
        y: y + barHeight / 2 + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderRowAxis(
      items.map((_, index) => ({ y: rowTop + slot * (index + 0.5), label: '' })),
      plot,
      style,
    ),
  );

  parts.push(
    renderTextBlock({
      lines: ['竖线为同组平均'],
      x: plot.x + plot.width,
      y: plot.y - 10,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: style.ink,
      anchor: 'end',
      opacity: 0.7,
    }),
  );

  return parts.join('');
}

export const benchmarkDefinition: ChartDefinition<'Benchmark'> = {
  type: 'Benchmark',
  name: '对标图',
  use: '实际值与基准对比、达标情况',
  fields: 'items 的 group 为对比分组、value 为实际值',
  dataShape: 'items',
  render,
};
