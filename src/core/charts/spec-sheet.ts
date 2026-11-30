import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 参数表：规格项、参数值、说明三列，条目之间发丝线分隔。
 * 配置文档、硬件规格该有的样子。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const nameWidth = Math.min(
    220,
    Math.max(...table.rows.map((row) => ctx.metrics.width(row[0] ?? '', FONT.archGroup))) + SPACE.lg,
  );
  const valueWidth = Math.min(
    200,
    Math.max(...table.rows.map((row) => ctx.metrics.width(row[1] ?? '', FONT.archGroup))) + SPACE.lg,
  );
  const noteWidth = ctx.area.width - nameWidth - valueWidth;
  const headerBand = FONT.archGroup * 2;
  const rowHeight = Math.min(72, (ctx.area.height - headerBand) / table.rows.length);

  const parts: string[] = [
    ctx.title(),
    renderTextBlock({
      lines: [table.headers[0] ?? '规格项'],
      x: ctx.area.x,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      weight: 700,
      opacity: 0.8,
    }),
    renderTextBlock({
      lines: [table.headers[1] ?? '参数'],
      x: ctx.area.x + nameWidth,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      weight: 700,
      opacity: 0.8,
    }),
  ];
  if (table.headers[2]) {
    parts.push(
      renderTextBlock({
        lines: [table.headers[2]],
        x: ctx.area.x + nameWidth + valueWidth,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 700,
        opacity: 0.8,
      }),
    );
  }

  table.rows.forEach((row, index) => {
    const y = ctx.area.y + headerBand + rowHeight * index;
    const centerY = y + rowHeight / 2;
    parts.push(
      renderTextBlock({
        lines: [truncateText(row[0] ?? '', nameWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x,
        y: centerY + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [truncateText(row[1] ?? '', valueWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x + nameWidth,
        y: centerY + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (row[2]) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(row[2], noteWidth - SPACE.lg, FONT.archItem)],
          x: ctx.area.x + nameWidth + valueWidth,
          y: centerY + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.8,
        }),
      );
    }

    if (index > 0) {
      parts.push(
        renderPanel({
          x: ctx.area.x,
          y,
          width: ctx.area.width,
          height: 1,
          radius: 0,
          fill: DIAGRAM.cardStroke,
          stroke: 'none',
          opacity: 0.5,
        }),
      );
    }
  });

  return parts.join('');
}

export const specSheetDefinition: ChartDefinition<'SpecSheet'> = {
  type: 'SpecSheet',
  name: '参数表',
  use: '配置清单、硬件规格、参数对照',
  fields: 'tableData 的 headers 为规格项 / 参数 / 说明，rows 每行一条规格',
  dataShape: 'table',
  render,
};
