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
import { readableText, tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 表格热力图：一张完整的表，格子的颜色就是数值的大小。
 * 保留表格的行列结构，数字与热度同看，比纯色块更有据可查。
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
    140,
    Math.max(...rowLabels.map((label) => ctx.metrics.width(label, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, rowLabels.length, columns.length, headerWidth, FONT.tableHead * 2.2);

  const parts: string[] = [ctx.title()];

  // 表头底色带先画，列标题叠在上面
  parts.push(
    renderPanel({
      x: ctx.area.x,
      y: grid.originY - FONT.tableHead * 1.6,
      width: ctx.area.width,
      height: FONT.tableHead * 2,
      radius: 6,
      fill: tint(theme.primaryColor, 0.92),
      stroke: 'none',
      handDrawn: false,
      seed: 0,
    }),
  );

  parts.push(
    renderColumnLabels(columns, grid, { ...style, fontSize: FONT.tableHead, ink: DIAGRAM.cardInk }),
    renderRowLabels(rowLabels, grid, style),
  );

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
          lines: [String(Math.round(value * 100) / 100)],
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
  });

  return parts.join('');
}

export const heatTableDefinition: ChartDefinition<'HeatTable'> = {
  type: 'HeatTable',
  name: '表格热力图',
  use: '表格数据热度、行列对照、指标面板',
  fields: 'tableData 的 headers 首列外为指标列、rows 首格为行名、其余为数值',
  dataShape: 'table',
  render,
};
