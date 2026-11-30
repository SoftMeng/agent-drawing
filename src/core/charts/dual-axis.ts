import type { ChartContext, ChartDefinition } from './definition.js';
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
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 双轴折线图：左轴读 value，右轴读 secondary。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const { theme, font } = options;
  const primary = items.map((item) => item.value!);
  const secondary = items.map((item) => item.secondary!);
  const leftScale = niceScale(Math.min(...primary), Math.max(...primary));
  const rightScale = niceScale(Math.min(...secondary), Math.max(...secondary));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...leftScale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const rightWidth =
    Math.max(...rightScale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const plotWidth = plot.width - rightWidth;
  const step = items.length > 1 ? plotWidth / (items.length - 1) : 0;
  const leftSpan = leftScale.max - leftScale.min || 1;
  const rightSpan = rightScale.max - rightScale.min || 1;
  const xOf = (index: number) => plot.x + step * index;
  const yLeft = (value: number) => plot.y + plot.height * (1 - (value - leftScale.min) / leftSpan);
  const yRight = (value: number) => plot.y + plot.height * (1 - (value - rightScale.min) / rightSpan);

  const parts: string[] = [ctx.title(), renderValueAxis(leftScale, plot, style)];

  // 右轴刻度
  for (const tick of rightScale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: plot.x + plotWidth + 8,
        y: yRight(tick),
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'start',
        opacity: 0.62,
      }),
    );
  }

  const series: { color: string; points: { x: number; y: number }[] }[] = [
    { color: theme.primaryColor, points: items.map((item, index) => ({ x: xOf(index), y: yLeft(item.value!) })) },
    { color: theme.dangerColor, points: items.map((item, index) => ({ x: xOf(index), y: yRight(item.secondary!) })) },
  ];

  series.forEach((entry, index) => {
    if (entry.points.length > 1) {
      parts.push(
        renderPolyline(entry.points, {
          color: entry.color,
          strokeWidth: 2.2,
          handDrawn: options.isHandDrawn,
          seed: options.seed + index,
          sharp: true,
        }),
      );
    }
    for (const point of entry.points) {
      parts.push(
        renderDot({
          cx: point.x,
          cy: point.y,
          r: 4,
          fill: theme.backgroundColor,
          stroke: entry.color,
          strokeWidth: 2,
        }),
      );
    }
  });

  // 图例
  const legends = ['左轴指标', '右轴指标'];
  legends.forEach((name, index) => {
    const x = ctx.area.x + ctx.area.width - (legends.length - index) * 100;
    parts.push(
      renderTextBlock({
        lines: [`■ ${name}`],
        x,
        y: ctx.area.y - 42,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: series[index]!.color,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      items.map((_, index) => xOf(index)),
      items.map((item) => item.label),
      { ...plot, width: plotWidth },
      style,
    ),
  );

  return parts.join('');
}

export const dualAxisDefinition: ChartDefinition<'DualAxis'> = {
  type: 'DualAxis',
  name: '双轴折线图',
  use: '量纲不同的两条趋势、量与价、量与率',
  fields: 'items 的 value 为左轴、secondary 为右轴',
  dataShape: 'items',
  render,
};
