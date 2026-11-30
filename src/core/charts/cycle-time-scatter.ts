import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderBottomAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 周期时间散点：横轴是完成时间，纵轴是这件事花了几天。
 * 散点越散说明交付越不稳定，趋势线向上说明越做越慢。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary ?? 1);
  const scaleX = niceScale(Math.min(...xs), Math.max(...xs));
  const scaleY = niceScale(0, Math.max(...ys));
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
  const spanX = scaleX.max - scaleX.min || 1;
  const spanY = scaleY.max - scaleY.min || 1;
  const xOf = (value: number) => plot.x + (plot.width * (value - scaleX.min)) / spanX;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scaleY.min) / spanY);

  const parts: string[] = [ctx.title(), renderValueAxis(scaleY, plot, style)];

  // 最小二乘趋势线
  const n = items.length;
  const meanX = xs.reduce((sum, value) => sum + value, 0) / n;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / n;
  const covariance = xs.reduce((sum, value, index) => sum + (value - meanX) * (ys[index]! - meanY), 0);
  const varianceX = xs.reduce((sum, value) => sum + (value - meanX) ** 2, 0) || 1;
  const slope = covariance / varianceX;
  const intercept = meanY - slope * meanX;
  const trend = [scaleX.min, scaleX.max].map((value) => ({
    x: xOf(value),
    y: yOf(Math.min(scaleY.max, Math.max(scaleY.min, slope * value + intercept))),
  }));
  parts.push(
    renderLine({
      x1: trend[0]!.x,
      y1: trend[0]!.y,
      x2: trend[1]!.x,
      y2: trend[1]!.y,
      color: theme.dangerColor,
      strokeWidth: 1.8,
      opacity: 0.7,
    }),
  );

  items.forEach((item, index) => {
    parts.push(
      renderDot({
        cx: xOf(item.value!),
        cy: yOf(item.secondary ?? 1),
        r: 5,
        fill: ctx.color(index % 6),
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.85,
      }),
    );
  });

  parts.push(renderBottomAxis(scaleX, plot, style));

  parts.push(
    renderTextBlock({
      lines: [`趋势 ${slope >= 0 ? '↑' : '↓'} ${formatTick(Math.round(slope * 100) / 100)} / 单位时间`],
      x: plot.x + plot.width,
      y: plot.y - 10,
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

export const cycleTimeScatterDefinition: ChartDefinition<'CycleTimeScatter'> = {
  type: 'CycleTimeScatter',
  name: '周期时间散点',
  use: '交付稳定性、周期趋势、异常慢件',
  fields: 'items 的 value 为完成时间（序）、secondary 为周期天数',
  dataShape: 'items',
  render,
};
