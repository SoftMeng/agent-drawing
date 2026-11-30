import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { parseTick } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 版本矩阵：功能为行、版本为列，某版本起支持该功能就打点。
 * 右侧给出首发版本，功能演进一眼可查。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const versions = table.headers.slice(1);
  const nameWidth = Math.min(
    220,
    Math.max(...table.rows.map((row) => ctx.metrics.width(row[0] ?? '', FONT.archGroup))) + SPACE.lg,
  );
  const launchWidth = 96;
  const columnWidth = (ctx.area.width - nameWidth - launchWidth) / versions.length;
  const headerBand = FONT.archGroup * 2.2;
  const rowHeight = Math.min(66, (ctx.area.height - headerBand) / table.rows.length);
  const dotRadius = Math.min(8, rowHeight * 0.24);

  const parts: string[] = [ctx.title()];

  versions.forEach((version, index) => {
    const x = ctx.area.x + nameWidth + columnWidth * index;
    parts.push(
      renderTextBlock({
        lines: [truncateText(version, columnWidth - SPACE.sm, FONT.archGroup)],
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

  parts.push(
    renderTextBlock({
      lines: ['首发'],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      weight: 700,
      opacity: 0.8,
    }),
  );

  table.rows.forEach((row, rowIndex) => {
    const y = ctx.area.y + headerBand + rowHeight * rowIndex;
    const centerY = y + rowHeight / 2;
    const states = versions.map((_, index) => parseTick(row[index + 1] ?? ''));
    const firstIndex = states.findIndex((state) => state === 'yes');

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
        weight: 500,
      }),
    );

    states.forEach((state, colIndex) => {
      const x = ctx.area.x + nameWidth + columnWidth * colIndex;
      const centerX = x + columnWidth / 2;
      if (state === 'yes') {
        parts.push(
          renderDot({
            cx: centerX,
            cy: centerY,
            r: dotRadius,
            fill: theme.primaryColor,
          }),
        );
      } else if (state === 'part') {
        parts.push(
          renderDot({
            cx: centerX,
            cy: centerY,
            r: dotRadius,
            fill: 'none',
            stroke: theme.mutedColor,
            strokeWidth: 1.6,
          }),
        );
      } else {
        parts.push(
          renderPanel({
            x: centerX - dotRadius * 0.5,
            y: centerY - 1,
            width: dotRadius,
            height: 2,
            radius: 1,
            fill: DIAGRAM.cardStroke,
            stroke: 'none',
          }),
        );
      }
    });

    if (firstIndex >= 0) {
      parts.push(
        renderTextBlock({
          lines: [versions[firstIndex] ?? ''],
          x: ctx.area.x + ctx.area.width,
          y: centerY + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.primaryColor,
          anchor: 'end',
          weight: 600,
        }),
      );
    }
  });

  return parts.join('');
}

export const versionMatrixDefinition: ChartDefinition<'VersionMatrix'> = {
  type: 'VersionMatrix',
  name: '版本矩阵',
  use: '功能演进、版本支持度、首发追溯',
  fields: 'tableData 的 headers 首列外为版本，rows 首格为功能名、其余为 ✓ / - 支持标记',
  dataShape: 'table',
  render,
};
