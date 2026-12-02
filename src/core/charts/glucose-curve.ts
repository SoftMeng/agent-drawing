import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderBand } from './finance-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 血糖曲线：实测值折线 + 目标控制区间带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const values = items.map((item) => item.value ?? 0);
  const upper = items.map((item) => item.secondary ?? item.value ?? 0);
  const lower = items.map((item) => item.duration ?? item.value ?? 0);
  const scale = niceScale(Math.min(...values, ...lower), Math.max(...values, ...upper));
  const style: AxisStyle = {
    font: options.font,
    line: DIAGRAM.connector,
    ink: DIAGRAM.cardDescInk,
    labelSize: FONT.axisLabel,
  };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const y = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);
  const points = items.map((item, index) => ({ x: plot.x + step * index, y: y(item.value ?? 0) }));
  const color = familyOf(ctx.color(1)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderBand(
      upper.map((item, index) => ({ x: plot.x + step * index, y: y(item) })),
      lower.map((item, index) => ({ x: plot.x + step * index, y: y(item) })),
      { color, opacity: 0.1 },
    ),
    renderPolyline(points, {
      color,
      strokeWidth: 2.2,
      handDrawn: options.isHandDrawn,
      seed: options.seed,
    }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      style,
    ),
  ];

  parts.push(
    renderTextBlock({
      lines: [`目标 ${lower[0]}~${upper[0]}`],
      x: plot.x + plot.width,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const glucoseCurveDefinition: ChartDefinition<'GlucoseCurve'> = {
  type: 'GlucoseCurve',
  name: '血糖曲线',
  use: '血糖监测、控糖效果评估、波动观察',
  fields: 'items 的 label 为时间、value 为血糖值、secondary 为目标上限、duration 为目标下限',
  dataShape: 'items',
  render,
};
