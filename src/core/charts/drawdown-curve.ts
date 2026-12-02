import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 回撤曲线：净值序列派生回撤率，向下面积。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  let peak = Number.NEGATIVE_INFINITY;
  const drawdowns = items.map((item) => {
    const value = item.value ?? 0;
    peak = Math.max(peak, value);
    return peak > 0 ? ((value - peak) / peak) * 100 : 0;
  });
  const scale = niceScale(Math.min(...drawdowns), 0);
  const plot = financePlot(ctx.area);
  const step = plot.width / (items.length - 1);
  const points = items.map((_, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - (drawdowns[index]! - scale.min) / (scale.max - scale.min || 1)),
  }));
  const color = familyOf(ctx.color(0)).accent;
  const worst = Math.min(...drawdowns);

  return [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderPolygon({
      points: [{ x: points[0]!.x, y: plot.y }, ...points, { x: points.at(-1)!.x, y: plot.y }],
      fill: color,
      opacity: 0.16,
    }),
    renderPolyline(points, { color, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
    renderTextBlock({
      lines: [`最大回撤 ${worst.toFixed(1)}%`],
      x: plot.x + plot.width,
      y: plot.y + 4,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'end',
      weight: 700,
    }),
  ].join('');
}

export const drawdownCurveDefinition: ChartDefinition<'DrawdownCurve'> = {
  type: 'DrawdownCurve',
  name: '回撤曲线',
  use: '策略回撤、净值风险、最大回撤评估',
  fields: 'items 的 label 为时点、value 为净值（回撤由序列派生）',
  dataShape: 'items',
  render,
};
