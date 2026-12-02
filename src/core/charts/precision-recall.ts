import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { plotFrame, renderValueAxis, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** PR 曲线：查准率对查全率，附平均精度估算。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 2) return '';

  const points = items
    .map((item) => ({ recall: item.value!, precision: item.secondary!, label: item.label }))
    .sort((a, b) => a.recall - b.recall);

  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.6);
  const xOf = (value: number) => plot.x + plot.width * value;
  const yOf = (value: number) => plot.y + plot.height * (1 - value);
  const color = familyOf(ctx.color(0)).accent;

  const ap = points.reduce((sum, point, index) => {
    if (index === 0) return sum;
    return sum + (points[index - 1]!.precision + point.precision) / 2 * (point.recall - points[index - 1]!.recall);
  }, 0);

  const baseline = items.find((item) => item.description?.trim())?.description?.trim();

  const parts: string[] = [
    ctx.title(),
    renderValueAxis({ min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] }, plot, style),
    renderBottomAxis({ min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] }, plot, style),
    renderLine({ x1: xOf(0), y1: yOf(1), x2: xOf(1), y2: yOf(0), color: DIAGRAM.connector, strokeWidth: 1.2, opacity: 0.6 }),
    renderPolyline(points.map((point) => ({ x: xOf(point.recall), y: yOf(point.precision) })), {
      color,
      strokeWidth: 2.4,
      handDrawn: options.isHandDrawn,
      seed: options.seed,
    }),
    renderTextBlock({
      lines: [`AP = ${ap.toFixed(2)}`],
      x: plot.x + plot.width - 8,
      y: plot.y + 14,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'end',
      weight: 700,
    }),
  ];

  if (baseline) {
    parts.push(
      renderTextBlock({
        lines: [baseline],
        x: plot.x + 8,
        y: plot.y - 6,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  }

  return parts.join('');
}

export const precisionRecallDefinition: ChartDefinition<'PrecisionRecall'> = {
  type: 'PrecisionRecall',
  name: 'PR 曲线',
  use: '检索质量评估、类别不均衡模型对比、阈值权衡',
  fields: 'items 的 label 为阈值、value 为查全率（0~1）、secondary 为查准率（0~1）；description 为基线说明',
  dataShape: 'items',
  render,
};
