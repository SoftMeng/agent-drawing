import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, type LabelStyle } from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 气泡矩阵：行列交叉处画气泡，面积就是数值。
 * 比色块矩阵多一层「量级」的直观感受，稀疏矩阵尤其好看。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const rowLabels = table.rows.map((row) => row[0] ?? '');
  const columns = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));
  const max = Math.max(...numbers.flat(), 0);

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    130,
    Math.max(...rowLabels.map((label) => ctx.metrics.width(label, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, rowLabels.length, columns.length, headerWidth, FONT.axisLabel * 2.4);
  const maxRadius = Math.min(grid.cellWidth, grid.cellHeight) * 0.38;

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(columns, grid, style),
    renderRowLabels(rowLabels, grid, style),
  ];

  numbers.forEach((row, rowIndex) => {
    row.forEach((value, col) => {
      if (value <= 0) return;
      const rect = cellRect(grid, rowIndex, col);
      const radius = maxRadius * Math.sqrt(value / (max || 1));
      parts.push(
        renderDot({
          cx: rect.x + rect.width / 2,
          cy: rect.y + rect.height / 2,
          r: Math.max(2.5, radius),
          fill: ctx.color(col % 6),
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          opacity: 0.88,
        }),
      );
      if (radius > 16) {
        parts.push(
          renderTextBlock({
            lines: [String(value)],
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2 + style.fontSize * 0.35,
            fontSize: style.fontSize,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(ctx.color(col % 6), DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 500,
          }),
        );
      }
    });
  });

  return parts.join('');
}

export const bubbleMatrixDefinition: ChartDefinition<'BubbleMatrix'> = {
  type: 'BubbleMatrix',
  name: '气泡矩阵',
  use: '交叉量级、稀疏矩阵、供需对照',
  fields: 'tableData 的 headers 首列外为列目、rows 首格为行目、其余为数值',
  dataShape: 'table',
  render,
};
