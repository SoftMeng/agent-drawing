import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import {
  cellRect,
  gridGeometry,
  renderColumnLabels,
  sequentialFill,
  type LabelStyle,
} from './matrix-kit.js';
import { renderLegend } from './legend-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 马赛克图：列宽按列总量，列内行高按行占比。
 * 两个维度的构成与交叉关系一次看完，比并排饼图诚实。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  // 第一列是行名，其余列是数值
  const rowLabels = table.rows.map((row) => row[0] ?? '');
  const columns = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));

  const columnTotals = columns.map((_, col) => numbers.reduce((sum, row) => sum + (row[col] ?? 0), 0));
  const grandTotal = columnTotals.reduce((sum, total) => sum + total, 0) || 1;
  const maxValue = Math.max(...numbers.flat());

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    130,
    Math.max(...rowLabels.map((label) => ctx.metrics.width(label, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, rowLabels.length, columns.length, headerWidth, FONT.axisLabel * 2.4);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(columns, grid, style),
    // 行不再对齐任何列内边界，用图例代替行标题
    renderLegend(
      rowLabels.map((label, index) => ({ label, color: ctx.color(index % 6) })),
      { x: ctx.area.x + headerWidth, y: ctx.area.y + 4, font, ink: theme.mutedColor, metrics: ctx.metrics },
    ),
  ];

  // 列宽按列总量分配；列内行段自上而下连续堆叠，高度按占列总量比例
  const plotHeight = grid.cellHeight * rowLabels.length;
  let cursorX = grid.originX;
  columns.forEach((_, col) => {
    const width = (grid.cellWidth * columns.length * columnTotals[col]!) / grandTotal;
    let cursorY = grid.originY;
    numbers.forEach((row, rowIndex) => {
      const value = row[col] ?? 0;
      const height = (plotHeight * value) / (columnTotals[col] || 1);
      const y = cursorY;
      cursorY += height;
      const fill = sequentialFill(ctx.color(rowIndex % 6), value, maxValue);
      parts.push(
        renderPanel({
          x: cursorX + 1,
          y: y + 1,
          width: Math.max(2, width - 2),
          height: Math.max(2, height - 2),
          radius: 4,
          fill,
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + rowIndex * 7 + col,
        }),
      );
      if (width > 44 && height > 22 && value > 0) {
        parts.push(
          renderTextBlock({
            lines: [String(value)],
            x: cursorX + width / 2,
            y: y + height / 2 + style.fontSize * 0.35,
            fontSize: style.fontSize,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(fill, DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 500,
          }),
        );
      }
    });
    cursorX += width;
  });

  return parts.join('');
}

export const mosaicPlotDefinition: ChartDefinition<'MosaicPlot'> = {
  type: 'MosaicPlot',
  name: '马赛克图',
  use: '两维度交叉构成、列内占比、结构对比',
  fields: 'tableData 的 headers 为列名（首列外的列都参与）、rows 首格为行名、其余为数量',
  dataShape: 'table',
  render,
};
