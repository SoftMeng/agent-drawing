import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 收益率曲线：期限 → 利率。 */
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

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderPolyline(points, { color, strokeWidth: 2.4, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
  ];

  items.forEach((item, index) => {
    const first = index === 0;
    const last = index === items.length - 1;
    parts.push(
      renderDot({ cx: points[index]!.x, cy: points[index]!.y, r: 4, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
      renderTextBlock({
        lines: [`${values[index]}%`],
        x: points[index]!.x + (first ? 8 : last ? -8 : 0),
        y: points[index]!.y - 12,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: first ? 'start' : last ? 'end' : 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const yieldCurveDefinition: ChartDefinition<'YieldCurve'> = {
  type: 'YieldCurve',
  name: '收益率曲线',
  use: '利率期限结构、收益率变化、估值参考',
  fields: 'items 的 label 为期限、value 为利率（%）',
  dataShape: 'items',
  render,
};
