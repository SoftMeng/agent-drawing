import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** Q-Q 图：理论分位数对样本分位数，偏离对角线即偏离正态。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 2) return '';

  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const scale = niceScale(Math.min(...xs, ...ys), Math.max(...xs, ...ys));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderLine({ x1: xOf(scale.min), y1: yOf(scale.min), x2: xOf(scale.max), y2: yOf(scale.max), color: DIAGRAM.connector, strokeWidth: 1.4 }),
  ];

  items.forEach((item, index) => {
    parts.push(renderDot({ cx: xOf(item.value!), cy: yOf(item.secondary!), r: 5, fill: color, opacity: 0.85 }));
  });

  parts.push(
    renderCategoryAxis(xs.map((value) => xOf(value)), items.map((item) => item.label), plot, style),
    renderTextBlock({
      lines: ['样本分位数 ↑'],
      x: plot.x + 8,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'start',
    }),
  );

  return parts.join('');
}

export const qqPlotDefinition: ChartDefinition<'QqPlot'> = {
  type: 'QqPlot',
  name: 'Q-Q 图',
  use: '正态性检验、分布对比、异常分位识别',
  fields: 'items 的 label 为分位点、value 为理论分位数、secondary 为样本分位数',
  dataShape: 'items',
  render,
};
