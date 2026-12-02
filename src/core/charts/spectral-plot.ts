import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 频谱图：频率对功率的谱线，主峰自动标注。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const scale = niceScale(0, Math.max(...values));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const points = items.map((item, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - (item.value ?? 0) / span),
  }));
  const color = familyOf(ctx.color(0)).accent;
  const peakIndex = values.indexOf(Math.max(...values));

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderPolygon({
      points: [{ x: points[0]!.x, y: plot.y + plot.height }, ...points, { x: points.at(-1)!.x, y: plot.y + plot.height }],
      fill: color,
      opacity: 0.16,
    }),
    renderPolyline(points, { color, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderLine({ x1: points[peakIndex]!.x, y1: points[peakIndex]!.y, x2: points[peakIndex]!.x, y2: plot.y + plot.height, color: DIAGRAM.connector, strokeWidth: 1, opacity: 0.5 }),
    renderTextBlock({
      lines: [`主峰 ${items[peakIndex]!.label}`],
      x: points[peakIndex]!.x,
      y: points[peakIndex]!.y - 10,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      weight: 600,
    }),
    renderCategoryAxis(points.map((point) => point.x), items.map((item) => item.label), plot, style),
  ];

  return parts.join('');
}

export const spectralPlotDefinition: ChartDefinition<'SpectralPlot'> = {
  type: 'SpectralPlot',
  name: '频谱图',
  use: '周期成分分析、频域能量分布、故障诊断',
  fields: 'items 的 label 为频率或频段、value 为功率或幅值',
  dataShape: 'items',
  render,
};
