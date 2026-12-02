import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 回归散点：散点 + 最小二乘拟合线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 3) return '';

  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const n = items.length;
  const meanX = xs.reduce((sum, value) => sum + value, 0) / n;
  const meanY = ys.reduce((sum, value) => sum + value, 0) / n;
  const covariance = xs.reduce((sum, value, index) => sum + (value - meanX) * (ys[index]! - meanY), 0);
  const variance = xs.reduce((sum, value) => sum + (value - meanX) ** 2, 0) || 1;
  const slope = covariance / variance;
  const intercept = meanY - slope * meanX;

  const xScale = niceScale(Math.min(...xs), Math.max(...xs));
  const yScale = niceScale(Math.min(...ys), Math.max(...ys));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const xSpan = xScale.max - xScale.min || 1;
  const ySpan = yScale.max - yScale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - xScale.min) / xSpan);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - yScale.min) / ySpan);
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(yScale, plot, style),
    renderLine({
      x1: xOf(xScale.min),
      y1: yOf(slope * xScale.min + intercept),
      x2: xOf(xScale.max),
      y2: yOf(slope * xScale.max + intercept),
      color,
      strokeWidth: 2.2,
    }),
  ];

  items.forEach((item) => {
    parts.push(renderDot({ cx: xOf(item.value!), cy: yOf(item.secondary!), r: 5, fill: color, opacity: 0.7 }));
  });

  parts.push(renderCategoryAxis(xs.map((value) => xOf(value)), items.map((item) => item.label), plot, style));

  const r2 = (covariance * covariance) / (variance * ys.reduce((sum, value) => sum + (value - meanY) ** 2, 0) || 1);
  parts.push(
    renderTextBlock({
      lines: [`R² = ${r2.toFixed(2)}`],
      x: plot.x + plot.width,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const regressionScatterDefinition: ChartDefinition<'RegressionScatter'> = {
  type: 'RegressionScatter',
  name: '回归散点图',
  use: '相关性分析、趋势拟合、预测依据',
  fields: 'items 的 label 为观测、value 为自变量、secondary 为因变量',
  dataShape: 'items',
  render,
};
