import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { tint } from '../util/color.js';
import { FONT, SPACE } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 热力图：行 × 列的强度矩阵。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const rows = [...new Set(items.map((item) => item.group ?? item.label))];
  const columns = [...new Set(items.map((item) => item.label))];
  const maxValue = Math.max(...items.map((item) => item.value!), 0) || 1;

  const labelWidth = Math.max(...rows.map((row) => ctx.metrics.width(row, FONT.axisLabel))) + SPACE.md;
  const columnWidth = ctx.area.width - labelWidth;
  const cellWidth = columnWidth / columns.length;
  const cellHeight = Math.min(
    (ctx.area.height - FONT.axisLabel * 2) / rows.length,
    cellWidth * 0.6,
  );
  const gridHeight = cellHeight * rows.length;

  const parts: string[] = [ctx.title()];
  rows.forEach((row, rowIndex) => {
    parts.push(
      renderTextBlock({
        lines: [row],
        x: ctx.area.x,
        y: ctx.area.y + rowIndex * cellHeight + cellHeight / 2 + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'start',
      }),
    );
    columns.forEach((column, columnIndex) => {
      const value =
        items.find((item) => (item.group ?? item.label) === row && item.label === column)?.value ?? 0;
      const ratio = Math.max(0, value) / maxValue;
      parts.push(
        renderPanel({
          x: ctx.area.x + labelWidth + columnIndex * cellWidth + 2,
          y: ctx.area.y + rowIndex * cellHeight + 2,
          width: cellWidth - 4,
          height: cellHeight - 4,
          radius: 4,
          fill: tint(theme.primaryColor, 0.96 - 0.62 * ratio),
          stroke: theme.backgroundColor,
          strokeWidth: 1,
        }),
      );
      if (ratio > 0.55) {
        parts.push(
          renderTextBlock({
            lines: [String(value)],
            x: ctx.area.x + labelWidth + columnIndex * cellWidth + cellWidth / 2,
            y: ctx.area.y + rowIndex * cellHeight + cellHeight / 2 + FONT.axisLabel * 0.35,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.markInk,
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
    });
  });

  columns.forEach((column, columnIndex) => {
    parts.push(
      renderTextBlock({
        lines: [column],
        x: ctx.area.x + labelWidth + columnIndex * cellWidth + cellWidth / 2,
        y: ctx.area.y + gridHeight + FONT.axisLabel * 1.6,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const heatmapDefinition: ChartDefinition<'Heatmap'> = {
  type: 'Heatmap',
  name: '热力图',
  use: '行 × 列的强度与密度',
  fields: 'items 的 group 为行、label 为列、value 为强度',
  dataShape: 'items',
  render,
};
