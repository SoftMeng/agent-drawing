import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 术语对照：每个维度两根条，两个术语一比高下。
 * 评价用词、品牌调性、功能取向的逐项对比。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 3) return '';

  const { theme, font } = ctx.options;
  const terms = table.headers.slice(1);
  const labelWidth = Math.min(
    160,
    Math.max(...table.rows.map((row) => ctx.metrics.width(row[0] ?? '', FONT.archGroup))) + SPACE.lg,
  );
  const columnWidth = (ctx.area.width - labelWidth) / terms.length;
  const headerBand = FONT.archGroup * 2.2;
  const rowHeight = Math.min(76, (ctx.area.height - headerBand) / table.rows.length);
  const barHeight = Math.min(13, rowHeight * 0.26);

  const parts: string[] = [ctx.title()];

  terms.forEach((term, index) => {
    const x = ctx.area.x + labelWidth + columnWidth * index;
    parts.push(
      renderTextBlock({
        lines: [truncateText(term, columnWidth - SPACE.md, FONT.archGroup)],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  const maxValue = Math.max(
    ...table.rows.flatMap((row) => row.slice(1).map((cell) => Number(cell) || 0)),
    1,
  );

  table.rows.forEach((row, rowIndex) => {
    const y = ctx.area.y + headerBand + rowHeight * rowIndex;
    parts.push(
      renderTextBlock({
        lines: [truncateText(row[0] ?? '', labelWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x,
        y: y + rowHeight / 2 + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    terms.forEach((_, termIndex) => {
      const value = Number(row[termIndex + 1]) || 0;
      const x = ctx.area.x + labelWidth + columnWidth * termIndex;
      const trackWidth = columnWidth - SPACE.lg * 2;
      const color = ctx.color(termIndex % 6);
      const barY = y + rowHeight / 2 - barHeight / 2;

      parts.push(
        renderPanel({
          x: x + SPACE.lg,
          y: barY,
          width: trackWidth,
          height: barHeight,
          radius: barHeight / 2,
          fill: DIAGRAM.groupFill,
          stroke: 'none',
        }),
        renderPanel({
          x: x + SPACE.lg,
          y: barY,
          width: Math.max(2, (trackWidth * value) / maxValue),
          height: barHeight,
          radius: barHeight / 2,
          fill: color,
          stroke: 'none',
        }),
        renderTextBlock({
          lines: [String(Math.round(value))],
          x: x + columnWidth - SPACE.sm,
          y: barY + barHeight * 0.5 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  return parts.join('');
}

export const termCompareDefinition: ChartDefinition<'TermCompare'> = {
  type: 'TermCompare',
  name: '术语对照',
  use: '用词对比、调性对照、逐项打分',
  fields: 'tableData 的 headers 首列外为术语，rows 首格为维度、其余为分值',
  dataShape: 'table',
  render,
};
