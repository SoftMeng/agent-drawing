import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderBand, renderStepLine } from './finance-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 剂量时间线：阶梯剂量曲线 + 目标剂量带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const doses = items.map((item) => item.value ?? 0);
  const upper = items.map((item) => item.secondary ?? item.value ?? 0);
  const lower = items.map((item) => item.duration ?? item.value ?? 0);
  const scale = niceScale(Math.min(...doses, ...lower), Math.max(...doses, ...upper));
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
    renderStepLine(points, {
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

  points.forEach((point) => {
    parts.push(renderDot({ cx: point.x, cy: point.y, r: 4, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }));
  });

  return parts.join('');
}

export const dosageTimelineDefinition: ChartDefinition<'DosageTimeline'> = {
  type: 'DosageTimeline',
  name: '剂量时间线',
  use: '用药方案调整、剂量滴定、疗效与副作用权衡',
  fields: 'items 的 label 为时点、value 为剂量、secondary 为上限、duration 为下限',
  dataShape: 'items',
  render,
};
