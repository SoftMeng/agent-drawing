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
 * 同期群矩阵：每行一个同期群，往右是第 N 周的留存率。
 * 右三角自然出现空缺，行与行的衰减曲线可以直接对比。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const rowLabels = table.rows.map((row) => row[0] ?? '');
  const columns = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell)));

  const present = numbers.flat().filter((value) => Number.isFinite(value) && value !== 0);
  const max = Math.max(...present, 0);
  const min = Math.min(...present, 0);
  // 留存率类数据用最大值归一；负值按 0 处理
  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    130,
    Math.max(...rowLabels.map((label) => ctx.metrics.width(label, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, rowLabels.length, columns.length, headerWidth, FONT.axisLabel * 2.4);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(columns, grid, style),
    renderRowLabels(rowLabels, grid, style),
  ];

  numbers.forEach((row, rowIndex) => {
    row.forEach((value, col) => {
      const rect = cellRect(grid, rowIndex, col);
      if (!Number.isFinite(value) || value === 0) {
        parts.push(
          renderPanel({
            ...rect,
            x: rect.x + 1.5,
            y: rect.y + 1.5,
            width: Math.max(2, rect.width - 3),
            height: Math.max(2, rect.height - 3),
            radius: 5,
            fill: '#f4f4f6',
            stroke: 'none',
          }),
        );
        return;
      }
      const normalized = max > min ? (value - min) / (max - min) : 1;
      const fill = sequentialFill(theme.primaryColor, normalized, 1);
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
          lines: [`${Math.round(value)}%`],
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

export const cohortMatrixDefinition: ChartDefinition<'CohortMatrix'> = {
  type: 'CohortMatrix',
  name: '同期群矩阵',
  use: '留存分析、同期群对比、衰减曲线',
  fields: 'tableData 的 headers 首列外为第 N 周、rows 首格为同期群、其余为留存率（空缺留空）',
  dataShape: 'table',
  render,
};
