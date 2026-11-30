import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 吞吐量图：每个周期完成了多少件事，配一条均值参考线。
 * 回答「团队每周能交付多少」—— 排期与承诺都拿它当依据。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const scale = niceScale(0, Math.max(...values));
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const plot = {
    x: ctx.area.x,
    y: ctx.area.y,
    width: ctx.area.width,
    height: ctx.area.height - FONT.axisLabel * 2.6,
  };
  const slot = plot.width / items.length;
  const barWidth = Math.min(64, slot * 0.6);
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  items.forEach((item, index) => {
    const centerX = plot.x + slot * (index + 0.5);
    const top = yOf(item.value!);
    parts.push(
      renderPanel({
        x: centerX - barWidth / 2,
        y: top,
        width: barWidth,
        height: Math.max(2, plot.y + plot.height - top),
        radius: 6,
        fill: ctx.color(index % 6),
        stroke: 'none',
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [item.label.trim()],
        x: centerX,
        y: plot.y + plot.height + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.78,
      }),
    );
  });

  // 均值参考线
  parts.push(
    renderLine({
      x1: plot.x,
      y1: yOf(mean),
      x2: plot.x + plot.width,
      y2: yOf(mean),
      color: theme.dangerColor,
      strokeWidth: 1.6,
      opacity: 0.75,
    }),
    renderTextBlock({
      lines: [`均值 ${formatTick(Math.round(mean * 10) / 10)}`],
      x: plot.x + plot.width,
      y: yOf(mean) - 8,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.dangerColor,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const throughputChartDefinition: ChartDefinition<'ThroughputChart'> = {
  type: 'ThroughputChart',
  name: '吞吐量图',
  use: '团队交付速率、周期产能、排期依据',
  fields: 'items 的 label 为周期、value 为完成数量',
  dataShape: 'items',
  render,
};
