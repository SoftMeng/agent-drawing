import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { niceScale, plotFrame, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 边缘直方图：主散点 + 顶部与右侧的分布直方。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 3) return '';

  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const xScale = niceScale(Math.min(...xs), Math.max(...xs));
  const yScale = niceScale(Math.min(...ys), Math.max(...ys));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const margin = 74;
  const plot = {
    x: ctx.area.x + 56,
    y: ctx.area.y + margin,
    width: ctx.area.width - 56 - margin,
    height: ctx.area.height - margin - 44,
  };
  const color = familyOf(ctx.color(0)).accent;
  const parts: string[] = [
    ctx.title(),
    renderValueAxis(yScale, { ...plot, width: plot.width }, style),
  ];

  // 边缘直方：x 与 y 各 8 桶
  const bins = 8;
  const xCounts: number[] = Array.from({ length: bins }, () => 0);
  const yCounts: number[] = Array.from({ length: bins }, () => 0);
  const bucketOf = (value: number, min: number, max: number) =>
    Math.min(bins - 1, Math.max(0, Math.floor((value - min) / ((max - min || 1) / bins))));
  for (const item of items) {
    const bucketX = bucketOf(item.value!, xScale.min, xScale.max);
    const bucketY = bucketOf(item.secondary!, yScale.min, yScale.max);
    xCounts[bucketX] = (xCounts[bucketX] ?? 0) + 1;
    yCounts[bucketY] = (yCounts[bucketY] ?? 0) + 1;
  }
  const xMax = Math.max(...xCounts, 1);
  const yMax = Math.max(...yCounts, 1);
  const topH = margin - 22;
  xCounts.forEach((count, bucket) => {
    const width = plot.width / bins;
    const height = (count / xMax) * (topH - 8);
    parts.push(
      renderSurface({
        path: shapePath('rect', width - 3, Math.max(2, height), options.seed + bucket, options.isHandDrawn, 3),
        x: plot.x + width * bucket + 1.5,
        y: plot.y - 12 - height,
        fill: color,
        opacity: 0.4,
      }),
    );
  });
  yCounts.forEach((count, bucket) => {
    const height = plot.height / bins;
    const width = (count / yMax) * (margin - 22);
    parts.push(
      renderSurface({
        path: shapePath('rect', Math.max(2, width), height - 3, options.seed + bucket + 8, options.isHandDrawn, 3),
        x: plot.x + plot.width + 12,
        y: plot.y + height * bucket + 1.5,
        fill: color,
        opacity: 0.4,
      }),
    );
  });

  items.forEach((item) => {
    parts.push(
      renderDot({
        cx: plot.x + plot.width * ((item.value! - xScale.min) / (xScale.max - xScale.min || 1)),
        cy: plot.y + plot.height * (1 - (item.secondary! - yScale.min) / (yScale.max - yScale.min || 1)),
        r: 4.5,
        fill: color,
        opacity: 0.75,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: ['上：X 分布', '右：Y 分布'],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  );

  return parts.join('');
}

export const marginalHistogramDefinition: ChartDefinition<'MarginalHistogram'> = {
  type: 'MarginalHistogram',
  name: '边缘直方图',
  use: '双变量分布观察、边际分布核对、相关探索',
  fields: 'items 的 label 为观测、value 为 X、secondary 为 Y',
  dataShape: 'items',
  render,
};
