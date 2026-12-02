import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { fitText } from '../text/layout.js';
import { FONT, RADIUS, clamp } from '../design/tokens.js';
import { isEmphasized } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

const HEADER_H = 60;
const ROW_H = 64;
const MIN_FIRST_COL = 168;
const CELL_PAD = 20;

/** 对比表：首列按内容定宽，其余列均分，整表撑满内容区宽度。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const model = data.tableData;
  if (!model || model.headers.length === 0) return '';

  const { theme, font, textBehavior } = options;
  const { area } = ctx;
  const spacing = spacingFor(hints);

  const columnCount = model.headers.length;
  const firstWidth =
    columnCount === 1
      ? area.width
      : clamp(ctx.metrics.width(model.headers[0] ?? '', FONT.tableHead) + CELL_PAD * 2, MIN_FIRST_COL, area.width * 0.35);
  const otherWidth = columnCount === 1 ? 0 : (area.width - firstWidth) / (columnCount - 1);
  const widths = model.headers.map((_, column) => (column === 0 ? firstWidth : otherWidth));

  const rowHeight = clamp(ROW_H * spacing.layer, 40, 96);
  const tableHeight = HEADER_H + model.rows.length * rowHeight;
  const top = area.y + Math.max(0, (area.height - tableHeight) / 2);
  const left = area.x;

  const parts: string[] = [ctx.title()];

  parts.push(
    renderPanel({
      x: left,
      y: top,
      width: area.width,
      height: HEADER_H,
      radius: { tl: RADIUS.panel, tr: RADIUS.panel, br: 0, bl: 0 },
      fill: theme.primaryColor,
    }),
  );

  let cursorX = left;
  model.headers.forEach((header, column) => {
    const columnWidth = widths[column] ?? 0;
    const fit = fitText(header, { maxWidth: columnWidth - CELL_PAD * 2, fontSize: FONT.tableHead, behavior: 'truncate' });
    parts.push(
      renderTextBlock({
        lines: fit.lines,
        x: cursorX + CELL_PAD,
        y: top + HEADER_H / 2 + FONT.tableHead * 0.36,
        fontSize: fit.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.markInk,
        anchor: 'start',
        weight: 700,
      }),
    );
    cursorX += columnWidth;
  });

  model.rows.forEach((row, rowIndex) => {
    const rowY = top + HEADER_H + rowIndex * rowHeight;
    const isLast = rowIndex === model.rows.length - 1;
    const emphasized = isEmphasized(hints, row[0] ?? String(rowIndex));
    const fill = emphasized ? ctx.color(0) : rowIndex % 2 === 0 ? theme.secondaryColor : theme.backgroundColor;

    parts.push(
      renderPanel({
        x: left,
        y: rowY,
        width: area.width,
        height: rowHeight,
        radius: isLast ? { tl: 0, tr: 0, br: RADIUS.panel, bl: RADIUS.panel } : 0,
        fill,
      }),
    );

    let cellX = left;
    model.headers.forEach((_, column) => {
      const columnWidth = widths[column] ?? 0;
      const value = row[column] ?? '';
      const fit = fitText(value, {
        maxWidth: columnWidth - CELL_PAD * 2,
        fontSize: FONT.tableCell,
        behavior: textBehavior === 'wrap' ? 'wrap' : 'truncate',
        maxLines: textBehavior === 'wrap' ? 2 : 1,
      });
      parts.push(
        renderTextBlock({
          lines: fit.lines,
          x: cellX + CELL_PAD,
          y: rowY + rowHeight / 2 + FONT.tableCell * 0.36,
          fontSize: fit.fontSize,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: emphasized ? ctx.ink(fill) : theme.primaryColor,
          anchor: 'start',
          weight: emphasized ? 700 : undefined,
          lineHeight: 1.3,
        }),
      );
      cellX += columnWidth;
    });
  });

  parts.push(
    renderPanel({
      x: left,
      y: top,
      width: area.width,
      height: tableHeight,
      radius: RADIUS.panel,
      fill: 'none',
      stroke: theme.primaryColor,
      strokeWidth: options.isHandDrawn ? theme.strokeWidth : 1.5,
      opacity: 0.85,
    }),
  );

  return parts.join('');
}

export const tableDefinition: ChartDefinition<'Table'> = {
  type: 'Table',
  name: '对比表',
  use: '两个及以上对象的逐项对比',
  fields: 'tableData.headers 与 tableData.rows',
  dataShape: 'table',
  render,
};
