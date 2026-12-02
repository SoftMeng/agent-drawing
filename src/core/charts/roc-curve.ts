import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { plotFrame, renderValueAxis, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** ROC 曲线：TPR 对 FPR，对角基线，梯形法估算 AUC。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 2) return '';

  // 按阈值降序即 FPR 递增
  const points = items
    .map((item) => ({ fpr: item.value!, tpr: item.secondary!, label: item.label }))
    .sort((a, b) => a.fpr - b.fpr);

  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.6);
  const xOf = (value: number) => plot.x + plot.width * value;
  const yOf = (value: number) => plot.y + plot.height * (1 - value);
  const color = familyOf(ctx.color(0)).accent;

  let auc = 0;
  for (let index = 1; index < points.length; index += 1) {
    const width = points[index]!.fpr - points[index - 1]!.fpr;
    auc += width * ((points[index]!.tpr + points[index - 1]!.tpr) / 2);
  }

  const parts: string[] = [
    ctx.title(),
    renderValueAxis({ min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] }, plot, style),
    renderBottomAxis({ min: 0, max: 1, step: 0.25, ticks: [0, 0.25, 0.5, 0.75, 1] }, plot, style),
    renderLine({ x1: xOf(0), y1: yOf(0), x2: xOf(1), y2: yOf(1), color: DIAGRAM.connector, strokeWidth: 1.2, opacity: 0.6 }),
    renderPolyline(
      [xOf(0), ...points.map((point) => point.fpr)].length >= 2
        ? [{ x: xOf(0), y: yOf(0) }, ...points.map((point) => ({ x: xOf(point.fpr), y: yOf(point.tpr) }))]
        : [],
      { color, strokeWidth: 2.4, handDrawn: options.isHandDrawn, seed: options.seed },
    ),
    renderTextBlock({
      lines: [`AUC = ${auc.toFixed(2)}`],
      x: plot.x + plot.width - 8,
      y: plot.y + 14,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'end',
      weight: 700,
    }),
    renderTextBlock({
      lines: ['假阳性率 FPR →'],
      x: plot.x + plot.width,
      y: plot.y + plot.height + FONT.axisLabel * 2.6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
    }),
    renderTextBlock({
      lines: ['真阳性率 TPR ↑'],
      x: plot.x + 8,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
    }),
  ];

  return parts.join('');
}

export const rocCurveDefinition: ChartDefinition<'RocCurve'> = {
  type: 'RocCurve',
  name: 'ROC 曲线',
  use: '分类器评估、阈值选择、模型对比',
  fields: 'items 的 label 为阈值、value 为 FPR（0~1）、secondary 为 TPR（0~1），按阈值排列',
  dataShape: 'items',
  render,
};
