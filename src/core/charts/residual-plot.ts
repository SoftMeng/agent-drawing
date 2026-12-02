import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 残差图：拟合值对残差，零线与两倍标准差带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 2) return '';

  const xs = items.map((item) => item.value!);
  const residuals = items.map((item) => item.secondary!);
  const sigma = Math.sqrt(residuals.reduce((sum, value) => sum + value * value, 0) / residuals.length) || 1;
  const scale = niceScale(Math.min(...residuals) - sigma, Math.max(...residuals) + sigma);
  const xScale = niceScale(Math.min(...xs), Math.max(...xs));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const ySpan = scale.max - scale.min || 1;
  const xSpan = xScale.max - xScale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - xScale.min) / xSpan);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / ySpan);
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderLine({ x1: plot.x, y1: yOf(0), x2: plot.x + plot.width, y2: yOf(0), color: DIAGRAM.connector, strokeWidth: 1.4 }),
    renderLine({ x1: plot.x, y1: yOf(2 * sigma), x2: plot.x + plot.width, y2: yOf(2 * sigma), color: DIAGRAM.connector, strokeWidth: 1, opacity: 0.5 }),
    renderLine({ x1: plot.x, y1: yOf(-2 * sigma), x2: plot.x + plot.width, y2: yOf(-2 * sigma), color: DIAGRAM.connector, strokeWidth: 1, opacity: 0.5 }),
  ];

  items.forEach((item, index) => {
    const out = Math.abs(item.secondary!) > 2 * sigma;
    parts.push(renderDot({ cx: xOf(item.value!), cy: yOf(item.secondary!), r: out ? 6 : 4.5, fill: out ? options.theme.dangerColor : color, opacity: 0.85 }));
  });

  parts.push(
    renderCategoryAxis(items.map((item) => xOf(item.value!)), items.map((item) => item.label), plot, style),
  );

  return parts.join('');
}

export const residualPlotDefinition: ChartDefinition<'ResidualPlot'> = {
  type: 'ResidualPlot',
  name: '残差图',
  use: '回归诊断、异方差识别、异常残差定位',
  fields: 'items 的 label 为观测、value 为拟合值、secondary 为残差',
  dataShape: 'items',
  render,
};
