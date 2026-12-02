import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { sequentialFill } from './matrix-kit.js';
import { niceScale } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 密度网格：观测点按网格分桶计数，色阶即密度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length < 2) return '';

  const grid = 10;
  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const xScale = niceScale(Math.min(...xs), Math.max(...xs));
  const yScale = niceScale(Math.min(...ys), Math.max(...ys));
  const counts: number[] = Array.from({ length: grid * grid }, () => 0);
  const bucket = (value: number, min: number, max: number) =>
    Math.min(grid - 1, Math.max(0, Math.floor((value - min) / ((max - min || 1) / grid))));
  for (const item of items) {
    const bx = bucket(item.value!, xScale.min, xScale.max);
    const by = bucket(item.secondary!, yScale.min, yScale.max);
    counts[by * grid + bx] = (counts[by * grid + bx] ?? 0) + 1;
  }
  const max = Math.max(...counts, 1);

  const plot = {
    x: ctx.area.x + 60,
    y: ctx.area.y + 24,
    width: ctx.area.width - 110,
    height: ctx.area.height - 74,
  };
  const cellW = plot.width / grid;
  const cellH = plot.height / grid;
  const color = familyOf(ctx.color(2)).accent;
  const parts: string[] = [ctx.title()];

  for (let row = 0; row < grid; row += 1) {
    for (let column = 0; column < grid; column += 1) {
      const count = counts[row * grid + column] ?? 0;
      if (count === 0) continue;
      parts.push(
        renderDot({
          cx: plot.x + cellW * (column + 0.5),
          cy: plot.y + cellH * (row + 0.5),
          r: Math.min(cellW, cellH) * (0.28 + (count / max) * 0.2),
          fill: sequentialFill(color, count, max),
          opacity: 0.85,
        }),
      );
    }
  }

  parts.push(
    renderTextBlock({
      lines: [`网格 ${grid}×${grid} · 最密 ${max} 点`],
      x: plot.x + plot.width,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  );

  return parts.join('');
}

export const contourDensityDefinition: ChartDefinition<'ContourDensity'> = {
  type: 'ContourDensity',
  name: '密度分布图',
  use: '热点聚集观察、稠密散点降载、区域密度对比',
  fields: 'items 的 label 为观测、value 为 X、secondary 为 Y；按网格聚合密度',
  dataShape: 'items',
  render,
};
