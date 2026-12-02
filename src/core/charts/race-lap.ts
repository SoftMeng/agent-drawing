import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 圈速图：每圈用时折线，最快圈标注。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const best = Math.min(...values);
  const scale = niceScale(best - 0.4, Math.max(...values) + 0.4);
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 60, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const points = items.map((item, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - ((item.value ?? 0) - scale.min) / span),
  }));
  const color = familyOf(ctx.color(0)).accent;
  const bestIndex = values.indexOf(best);

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderDot({ cx: points[bestIndex]!.x, cy: points[bestIndex]!.y, r: 6, fill: familyOf(ctx.color(3)).accent, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
    renderTextBlock({
      lines: [`最快圈 ${items[bestIndex]!.label} · ${best}s`],
      x: points[bestIndex]!.x,
      y: points[bestIndex]!.y - 14,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: familyOf(ctx.color(3)).accent,
      anchor: 'middle',
      weight: 700,
    }),
    renderCategoryAxis(points.map((point) => point.x), items.map((item) => item.label), plot, style),
  ];

  return parts.join('');
}

export const raceLapDefinition: ChartDefinition<'RaceLap'> = {
  type: 'RaceLap',
  name: '圈速图',
  use: '圈速一致性、进站策略复盘、耐力节奏',
  fields: 'items 的 label 为圈数、value 为该圈用时（秒）',
  dataShape: 'items',
  render,
};
