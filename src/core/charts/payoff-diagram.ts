import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 期权收益图：随标的价格变化的收益曲线 + 盈亏平衡点。 */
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
  const breakEven = values.findIndex((value) => value >= 0);

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
  ];

  if (breakEven >= 0) {
    const point = points[breakEven]!;
    parts.push(
      renderLine({
        x1: point.x,
        y1: plot.y,
        x2: point.x,
        y2: plot.y + plot.height,
        color: DIAGRAM.connector,
        strokeWidth: 1,
        opacity: 0.6,
      }),
      renderDot({ cx: point.x, cy: point.y, r: 5, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
      renderTextBlock({
        lines: [`盈亏平衡 ${items[breakEven]!.label}`],
        x: point.x + 8,
        y: point.y - 10,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  }

  return parts.join('');
}

export const payoffDiagramDefinition: ChartDefinition<'PayoffDiagram'> = {
  type: 'PayoffDiagram',
  name: '期权收益图',
  use: '期权收益结构、盈亏平衡点、敏感性分析',
  fields: 'items 的 label 为标的价格档、value 为对应收益',
  dataShape: 'items',
  render,
};
