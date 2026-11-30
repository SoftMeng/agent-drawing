import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill, type LabelStyle } from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

const BINS = 8;

/**
 * 密度矩阵：把散点按 x / y 各分 8 桶，数落进每格的点数，颜色即密度。
 * 散点太密看不清聚集区时，这就是那张图。
 */
function render(ctx: ChartContext): string {
  const points = ctx.data.items
    .filter((item) => typeof item.value === 'number' && typeof item.secondary === 'number')
    .map((item) => ({ x: item.value!, y: item.secondary! }));
  if (points.length === 0) return '';

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMin = Math.min(...ys);
  const yMax = Math.max(...ys);
  const xSpan = Math.max(xMax - xMin, 1e-9);
  const ySpan = Math.max(yMax - yMin, 1e-9);

  const counts = new Map<string, number>();
  let maxCount = 0;
  for (const point of points) {
    const col = Math.min(BINS - 1, Math.floor(((point.x - xMin) / xSpan) * BINS));
    const row = Math.min(BINS - 1, Math.floor(((point.y - yMin) / ySpan) * BINS));
    const key = `${row}@${col}`;
    const next = (counts.get(key) ?? 0) + 1;
    counts.set(key, next);
    maxCount = Math.max(maxCount, next);
  }

  const { theme, font } = ctx.options;
  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const grid = gridGeometry(ctx.area, BINS, BINS, 0, FONT.axisLabel * 1.9);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(formatBands(xMin, xMax, BINS, false), grid, style),
    renderRowLabels(formatBands(yMin, yMax, BINS, true), grid, style),
  ];

  for (let row = 0; row < BINS; row++) {
    for (let col = 0; col < BINS; col++) {
      const count = counts.get(`${row}@${col}`) ?? 0;
      if (count === 0) continue;
      const rect = cellRect(grid, row, col);
      // y 行序自下而上（数值轴），几何行序自上而下
      const fill = sequentialFill(theme.primaryColor, count, maxCount);
      parts.push(
        renderPanel({
          ...rect,
          x: rect.x + 1.5,
          y: rect.y + 1.5,
          width: Math.max(2, rect.width - 3),
          height: Math.max(2, rect.height - 3),
          radius: 5,
          fill,
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + row * 7 + col,
        }),
      );
      if (rect.width >= 46 && rect.height >= 30) {
        parts.push(
          renderTextBlock({
            lines: [String(count)],
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2 + style.fontSize * 0.35,
            fontSize: style.fontSize,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(fill, DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 500,
          }),
        );
      }
    }
  }

  return parts.join('');
}

/** 轴向分桶标签：行自上而下数值递减，列自左而右递增，保留 1 位小数。 */
function formatBands(min: number, max: number, bins: number, descending: boolean): string[] {
  const span = max - min;
  return Array.from({ length: bins }, (_, index) => {
    const lo = descending ? max - (span * (index + 1)) / bins : min + (span * index) / bins;
    const hi = descending ? max - (span * index) / bins : min + (span * (index + 1)) / bins;
    return `${format(lo)}~${format(hi)}`;
  });
}

function format(value: number): string {
  return Math.abs(value) >= 100 || Number.isInteger(value)
    ? String(Math.round(value))
    : value.toFixed(1);
}

export const densityMatrixDefinition: ChartDefinition<'DensityMatrix'> = {
  type: 'DensityMatrix',
  name: '密度矩阵',
  use: '二维分箱密度、点聚集区、热区发现',
  fields: 'items 的 value 为 x、secondary 为 y，点数自动分 8×8 桶',
  dataShape: 'items',
  render,
};
