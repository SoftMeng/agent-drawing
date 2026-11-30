import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill, type LabelStyle } from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 队列曲线：每个队列一行，格子的深浅是留存率。
 * 与同期群矩阵同源不同形：这里按周期横向读衰减。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const cohorts = table.rows.map((row) => row[0] ?? '');
  const periods = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));
  const max = Math.max(...numbers.flat(), 100);

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    140,
    Math.max(...cohorts.map((cohort) => ctx.metrics.width(cohort, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, cohorts.length, periods.length, headerWidth, FONT.axisLabel * 2.4);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(periods, grid, style),
    renderRowLabels(cohorts, grid, style),
  ];

  numbers.forEach((row, rowIndex) => {
    row.forEach((value, colIndex) => {
      const rect = cellRect(grid, rowIndex, colIndex);
      const fill = sequentialFill(ctx.color(rowIndex % 6), value, max);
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
          seed: ctx.options.seed + rowIndex * 7 + colIndex,
        }),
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

export const cohortCurveDefinition: ChartDefinition<'CohortCurve'> = {
  type: 'CohortCurve',
  name: '队列曲线',
  use: '同期群留存、周期衰减、队列横向对照',
  fields: 'tableData 的 headers 首列外为周期，rows 首格为队列、其余为留存率',
  dataShape: 'table',
  render,
};
