import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { binCounts, density } from './dist-kit.js';
import { formatTick, niceScale, renderBottomAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 等待时间分布：直方柱是观测频次，曲线是核密度。
 * 流程里「卡在哪一段、等了多久」从形状直接读出来。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const bins = binCounts(values, Math.min(12, Math.max(4, Math.ceil(Math.sqrt(values.length)))));
  const scale = niceScale(0, Math.max(...bins.map((bin) => bin.max)));
  const countScale = niceScale(0, Math.max(...bins.map((bin) => bin.count)));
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
  const spanX = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + (plot.width * (value - scale.min)) / spanX;
  const yOf = (count: number) => plot.y + plot.height * (1 - (count - countScale.min) / (countScale.max - countScale.min || 1));
  const slot = plot.width / bins.length;

  const parts: string[] = [ctx.title(), renderValueAxis(countScale, plot, style)];

  bins.forEach((bin, index) => {
    if (bin.count === 0) return;
    const top = yOf(bin.count);
    parts.push(
      renderPanel({
        x: plot.x + slot * index + 2,
        y: top,
        width: slot - 4,
        height: Math.max(2, plot.y + plot.height - top),
        radius: 4,
        fill: ctx.color(0),
        stroke: 'none',
        opacity: 0.35,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  // 核密度曲线：形状比柱子更平滑地指出「等待集中在哪」
  const curve = density(values, 64, { min: scale.min, max: scale.max });
  const peak = Math.max(...curve.map((point) => point.weight), 1e-6);
  parts.push(
    renderPolygon({
      points: [
        ...curve.map((point) => ({
          x: xOf(point.value),
          y: plot.y + plot.height - (point.weight / peak) * plot.height * 0.86,
        })),
        { x: plot.x + plot.width, y: plot.y + plot.height },
        { x: plot.x, y: plot.y + plot.height },
      ],
      fill: ctx.color(2),
      stroke: ctx.color(2),
      strokeWidth: 2,
      opacity: 0.22,
    }),
  );

  parts.push(renderBottomAxis(scale, plot, style));
  parts.push(
    renderTextBlock({
      lines: [`样本 ${values.length} · 中位等待 ${medianLabel(values)}`],
      x: plot.x + plot.width,
      y: plot.y - 10,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'end',
      opacity: 0.72,
    }),
  );

  return parts.join('');
}

function medianLabel(values: number[]): string {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
  return `${formatTick(Math.round(median * 10) / 10)} 分钟`;
}

export const waitTimeChartDefinition: ChartDefinition<'WaitTimeChart'> = {
  type: 'WaitTimeChart',
  name: '等待时间分布',
  use: '流程等待分析、瓶颈定位、响应时长分布',
  fields: 'items 的 label 为观测名、value 为等待时长（分钟）',
  dataShape: 'items',
  render,
};
