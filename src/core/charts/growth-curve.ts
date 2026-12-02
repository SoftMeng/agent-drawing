import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 生长曲线：多条系列随年龄变化的折线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const series = [...new Set(items.map((item) => item.group?.trim() || '指标'))];
  const ages = [...new Set(items.map((item) => item.label.trim()))];
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '指标'}|${item.label.trim()}`, item.value ?? 0);
  }
  const values = items.map((item) => item.value ?? 0);

  const scale = niceScale(Math.min(...values), Math.max(...values));
  const style: AxisStyle = {
    font: options.font,
    line: DIAGRAM.connector,
    ink: DIAGRAM.cardDescInk,
    labelSize: FONT.axisLabel,
  };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = ages.length > 1 ? plot.width / (ages.length - 1) : 0;
  const span = scale.max - scale.min || 1;
  const xOf = (age: string) => plot.x + step * ages.indexOf(age);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  series.forEach((name, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    const points = ages
      .map((age) => ({ age, value: valueOf.get(`${name}|${age}`) }))
      .filter((point) => point.value !== undefined)
      .map((point) => ({ x: xOf(point.age), y: yOf(point.value!) }));

    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 2.2,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
      ...points.map((point) =>
        renderDot({ cx: point.x, cy: point.y, r: 3.5, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
      ),
    );
  });

  parts.push(
    renderCategoryAxis(
      ages.map((age) => xOf(age)),
      ages,
      plot,
      style,
    ),
  );

  series.forEach((name, index) => {
    const x = plot.x + plot.width - series.length * 96 + index * 96;
    parts.push(
      renderDot({ cx: x + 5, cy: plot.y + 8, r: 5, fill: familyOf(ctx.color(index % 6)).accent }),
      renderTextBlock({
        lines: [name],
        x: x + 16,
        y: plot.y + 12,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const growthCurveDefinition: ChartDefinition<'GrowthCurve'> = {
  type: 'GrowthCurve',
  name: '生长曲线',
  use: '儿童生长发育、身高体重追踪、趋势对比',
  fields: 'items 的 group 为指标系列、label 为年龄、value 为测量值',
  dataShape: 'items',
  render,
};
