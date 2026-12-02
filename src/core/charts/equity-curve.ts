import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 净值曲线：面积 + 折线 + 末值标注。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const scale = niceScale(Math.min(...values), Math.max(...values));
  const plot = financePlot(ctx.area);
  const step = plot.width / (items.length - 1);
  const points = items.map((_, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - (values[index]! - scale.min) / (scale.max - scale.min || 1)),
  }));
  const color = familyOf(ctx.color(0)).accent;

  return [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderPolygon({
      points: [{ x: points[0]!.x, y: plot.y + plot.height }, ...points, { x: points.at(-1)!.x, y: plot.y + plot.height }],
      fill: color,
      opacity: 0.14,
    }),
    renderPolyline(points, { color, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
    renderTextBlock({
      lines: [`${values.at(-1)}`],
      x: points.at(-1)!.x + 10,
      y: points.at(-1)!.y - 8,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'start',
      weight: 700,
    }),
  ].join('');
}

export const equityCurveDefinition: ChartDefinition<'EquityCurve'> = {
  type: 'EquityCurve',
  name: '净值曲线',
  use: '组合净值走势、策略表现、累计收益',
  fields: 'items 的 label 为时点、value 为净值',
  dataShape: 'items',
  render,
};
