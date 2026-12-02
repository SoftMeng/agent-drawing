import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { renderBand, financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 预测区间：预测值 + 上下界的带状区域。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const mid = items.map((item) => item.value ?? 0);
  const upper = items.map((item) => item.secondary ?? item.value ?? 0);
  const lower = items.map((item) => item.duration ?? item.value ?? 0);
  const all = [...mid, ...upper, ...lower];
  const scale = niceScale(Math.min(...all), Math.max(...all));
  const plot = financePlot(ctx.area);
  const step = plot.width / (items.length - 1);
  const y = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / (scale.max - scale.min || 1));
  const midPoints = items.map((_, index) => ({ x: plot.x + step * index, y: y(mid[index]!) }));
  const topPoints = items.map((_, index) => ({ x: plot.x + step * index, y: y(upper[index]!) }));
  const bottomPoints = items.map((_, index) => ({ x: plot.x + step * index, y: y(lower[index]!) }));
  const color = familyOf(ctx.color(0)).accent;

  return [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderBand(topPoints, bottomPoints, { color, opacity: 0.18 }),
    renderPolyline(midPoints, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderCategoryAxis(
      midPoints.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
    renderTextBlock({
      lines: ['预测区间'],
      x: plot.x + plot.width,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'end',
      weight: 600,
    }),
  ].join('');
}

export const forecastBandDefinition: ChartDefinition<'ForecastBand'> = {
  type: 'ForecastBand',
  name: '预测区间图',
  use: '需求预测、置信区间、目标区间',
  fields: 'items 的 label 为期、value 为预测值、secondary 为上界、duration 为下界',
  dataShape: 'items',
  render,
};
