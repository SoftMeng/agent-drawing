import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import {
  cellRect,
  gridGeometry,
  renderColumnLabels,
  renderRowLabels,
  sequentialFill,
  type LabelStyle,
} from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 列联表：行 × 列的计数矩阵，末行末列是合计。
 * 交叉表该有的样子：格子是计数，边缘是合计，一眼核对总量。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const rowLabels = table.rows.map((row) => row[0] ?? '');
  const columns = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));
  const rowTotals = numbers.map((row) => row.reduce((sum, cell) => sum + cell, 0));
  const columnTotals = columns.map((_, col) => numbers.reduce((sum, row) => sum + (row[col] ?? 0), 0));
  const grandTotal = rowTotals.reduce((sum, total) => sum + total, 0);
  const max = Math.max(...numbers.flat(), 0);

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    130,
    Math.max(...rowLabels.map((label) => ctx.metrics.width(label, style.fontSize)),
      ctx.metrics.width('合计', style.fontSize)) + 24,
  );
  // 最右多一列合计
  const grid = gridGeometry(ctx.area, rowLabels.length + 1, columns.length + 1, headerWidth, FONT.axisLabel * 2.4);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels([...columns, '合计'], grid, style),
    renderRowLabels([...rowLabels, '合计'], grid, style),
  ];

  numbers.forEach((row, rowIndex) => {
    row.forEach((value, col) => {
      const rect = cellRect(grid, rowIndex, col);
      const fill = sequentialFill(theme.primaryColor, value, max);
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
          seed: ctx.options.seed + rowIndex * 7 + col,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [String(value)],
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
    });
    // 行合计
    const totalRect = cellRect(grid, rowIndex, columns.length);
    parts.push(
      renderTextBlock({
        lines: [String(rowTotals[rowIndex])],
        x: totalRect.x + totalRect.width / 2,
        y: totalRect.y + totalRect.height / 2 + style.fontSize * 0.35,
        fontSize: style.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  // 列合计与总计
  columns.forEach((_, col) => {
    const rect = cellRect(grid, rowLabels.length, col);
    parts.push(
      renderTextBlock({
        lines: [String(columnTotals[col])],
        x: rect.x + rect.width / 2,
        y: rect.y + rect.height / 2 + style.fontSize * 0.35,
        fontSize: style.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });
  const grandRect = cellRect(grid, rowLabels.length, columns.length);
  parts.push(
    renderTextBlock({
      lines: [String(grandTotal)],
      x: grandRect.x + grandRect.width / 2,
      y: grandRect.y + grandRect.height / 2 + style.fontSize * 0.35,
      fontSize: style.fontSize,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.zoneInk,
      anchor: 'middle',
      weight: 700,
    }),
  );

  return parts.join('');
}

export const contingencyTableDefinition: ChartDefinition<'ContingencyTable'> = {
  type: 'ContingencyTable',
  name: '列联表',
  use: '交叉计数、频次对照、合计核对',
  fields: 'tableData 的 headers 首列外为列目、rows 首格为行目、其余为计数',
  dataShape: 'table',
  render,
};
