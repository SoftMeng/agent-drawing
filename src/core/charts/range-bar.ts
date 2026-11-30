import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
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
import { tint } from '../util/color.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 区间条：从 value 延伸到 secondary，条长即区间跨度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const { theme, font } = options;
  const lows = items.map((item) => Math.min(item.value!, item.secondary!));
  const highs = items.map((item) => Math.max(item.value!, item.secondary!));
  const scale = niceScale(Math.min(...lows, 0), Math.max(...highs, 0));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...items.map((item) => measureText(item.label, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const barHeight = Math.min(24, (plot.height / Math.max(1, items.length)) * 0.42);
  const slot = Math.min(plot.height / Math.max(1, items.length), barHeight * 2.2);
  const rowTop = centeredRowTop(plot, items.length, slot);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  items.forEach((item, index) => {
    const y = rowTop + slot * index + (slot - barHeight) / 2;
    const low = Math.min(item.value!, item.secondary!);
    const high = Math.max(item.value!, item.secondary!);
    const color = ctx.color(index % 6);

    parts.push(
      renderPanel({
        x: xOf(low),
        y,
        width: Math.max(4, xOf(high) - xOf(low)),
        height: barHeight,
        radius: 5,
        fill: tint(color, 0.5),
        stroke: color,
        strokeWidth: 1.2,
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
  });

  parts.push(
    renderRowAxis(
      items.map((_, index) => ({ y: rowTop + slot * (index + 0.5), label: '' })),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const rangeBarDefinition: ChartDefinition<'RangeBar'> = {
  type: 'RangeBar',
  name: '区间条形图',
  use: '起止区间、波动范围、前后区间对比',
  fields: 'items 的 value 与 secondary 为区间两端、label 为条目名',
  dataShape: 'items',
  render,
};
