import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 功效曲线：不同样本量下功效随效应量变化，0.8 参考线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number',
  );
  if (items.length < 2) return '';

  const series = [...new Set(items.map((item) => item.group?.trim() || '样本量'))];
  const levels = [...new Set(items.map((item) => item.label.trim()))];
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '样本量'}|${item.label.trim()}`, item.value ?? 0);
  }
  const scale = niceScale(0, 1);
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 52, FONT.axisLabel * 2.4);
  const step = plot.width / Math.max(1, levels.length - 1);
  const yOf = (value: number) => plot.y + plot.height * (1 - value / (scale.max - scale.min || 1));
  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderLine({ x1: plot.x, y1: yOf(0.8), x2: plot.x + plot.width, y2: yOf(0.8), color: DIAGRAM.connector, strokeWidth: 1.2, opacity: 0.6 }),
    renderTextBlock({ lines: ['功效 0.8'], x: plot.x + plot.width, y: yOf(0.8) - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'end' }),
  ];

  series.forEach((name, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    const points = levels
      .map((level) => ({ level, value: valueOf.get(`${name}|${level}`) }))
      .filter((point) => point.value !== undefined)
      .map((point) => ({ x: plot.x + step * levels.indexOf(point.level), y: yOf(point.value!) }));
    parts.push(
      renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed + index }),
      renderTextBlock({
        lines: [name],
        x: plot.x + plot.width - 8,
        y: yOf(valueOf.get(`${name}|${levels[levels.length - 1]!}`) ?? 0) - 10,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(levels.map((level) => plot.x + step * levels.indexOf(level)), levels, plot, style),
  );

  return parts.join('');
}

export const powerCurveDefinition: ChartDefinition<'PowerCurve'> = {
  type: 'PowerCurve',
  name: '功效曲线',
  use: '样本量论证、检验功效评估、实验设计',
  fields: 'items 的 group 为样本量组、label 为效应量、value 为功效（0~1）',
  dataShape: 'items',
  render,
};
