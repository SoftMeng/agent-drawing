import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 控制图：序列折线 + 中心线与上下控制限，越限点标红。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 3) return '';

  const values = items.map((item) => item.value ?? 0);
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const sigma = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length) || 1;
  const scale = niceScale(Math.min(mean - 3 * sigma, ...values), Math.max(mean + 3 * sigma, ...values));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);
  const points = items.map((item, index) => ({ x: plot.x + step * index, y: yOf(item.value ?? 0) }));
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderLine({ x1: plot.x, y1: yOf(mean), x2: plot.x + plot.width, y2: yOf(mean), color: DIAGRAM.connector, strokeWidth: 1.4 }),
    renderLine({ x1: plot.x, y1: yOf(mean + 3 * sigma), x2: plot.x + plot.width, y2: yOf(mean + 3 * sigma), color: DIAGRAM.connector, strokeWidth: 1.2, opacity: 0.6 }),
    renderLine({ x1: plot.x, y1: yOf(mean - 3 * sigma), x2: plot.x + plot.width, y2: yOf(mean - 3 * sigma), color: DIAGRAM.connector, strokeWidth: 1.2, opacity: 0.6 }),
    renderTextBlock({ lines: ['UCL'], x: plot.x + plot.width, y: yOf(mean + 3 * sigma) - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'end' }),
    renderTextBlock({ lines: ['CL'], x: plot.x + plot.width, y: yOf(mean) - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'end' }),
    renderTextBlock({ lines: ['LCL'], x: plot.x + plot.width, y: yOf(mean - 3 * sigma) - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'end' }),
    renderPolyline(points, { color, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed }),
  ];

  items.forEach((item, index) => {
    const out = Math.abs((item.value ?? 0) - mean) > 3 * sigma;
    if (!out) return;
    parts.push(renderDot({ cx: points[index]!.x, cy: points[index]!.y, r: 6, fill: options.theme.dangerColor, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }));
  });

  parts.push(
    renderCategoryAxis(points.map((point) => point.x), items.map((item) => item.label), plot, style),
  );

  return parts.join('');
}

export const controlChartDefinition: ChartDefinition<'ControlChart'> = {
  type: 'ControlChart',
  name: '控制图',
  use: '过程稳定性监控、质量波动分析、越限告警',
  fields: 'items 的 label 为批次或时点、value 为测量值；中心线与 ±3σ 控制限由序列派生',
  dataShape: 'items',
  render,
};
