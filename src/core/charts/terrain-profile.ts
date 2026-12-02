import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 地形剖面：沿里程的高程剖面曲线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const scale = niceScale(Math.min(...values), Math.max(...values));
  const plot = { x: ctx.area.x + 56, y: ctx.area.y + 24, width: ctx.area.width - 80, height: ctx.area.height - 80 };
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
      opacity: 0.16,
    }),
    renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
  ].join('');
}

export const terrainProfileDefinition: ChartDefinition<'TerrainProfile'> = {
  type: 'TerrainProfile',
  name: '地形剖面图',
  use: '路线起伏、海拔变化、工程纵断面',
  fields: 'items 的 label 为里程点、value 为高程',
  dataShape: 'items',
  render,
};
