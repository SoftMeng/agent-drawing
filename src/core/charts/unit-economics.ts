import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 单位经济：每个指标一条靶心条，实际值对着目标值的刻度。
 * LTV、CAC、回本周期这类「实际 vs 目标」，靶心图最合适。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 3) return '';

  const { theme, font } = ctx.options;
  const metrics = table.rows.map((row) => row[0] ?? '');
  const groups = table.headers.slice(1);
  const numbers = table.rows.map((row) => row.slice(1).map((cell) => Number(cell) || 0));
  const maxValue = Math.max(...numbers.flat(), 1);

  const labelWidth = Math.min(
    160,
    Math.max(...metrics.map((metric) => ctx.metrics.width(metric, FONT.archGroup))) + SPACE.lg,
  );
  const columnWidth = (ctx.area.width - labelWidth) / groups.length;
  const headerBand = FONT.archGroup * 2.2;
  const rowHeight = Math.min(76, (ctx.area.height - headerBand) / metrics.length);
  const barHeight = Math.min(18, rowHeight * 0.3);

  const parts: string[] = [ctx.title()];

  groups.forEach((group, index) => {
    const x = ctx.area.x + labelWidth + columnWidth * index;
    parts.push(
      renderTextBlock({
        lines: [truncateText(group, columnWidth - SPACE.md, FONT.archGroup)],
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

  metrics.forEach((metric, rowIndex) => {
    const y = ctx.area.y + headerBand + rowHeight * rowIndex;
    parts.push(
      renderTextBlock({
        lines: [truncateText(metric, labelWidth - SPACE.lg, FONT.archGroup)],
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

    groups.forEach((_, groupIndex) => {
      const value = numbers[rowIndex]![groupIndex] ?? 0;
      const x = ctx.area.x + labelWidth + columnWidth * groupIndex;
      const trackWidth = columnWidth - SPACE.lg * 2;
      const color = ctx.color(groupIndex % 6);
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
          width: Math.max(3, (trackWidth * value) / maxValue),
          height: barHeight,
          radius: barHeight / 2,
          fill: color,
          stroke: 'none',
        }),
        // 目标刻度：满值的七成处
        renderPanel({
          x: x + SPACE.lg + trackWidth * 0.7 - 1,
          y: barY - 5,
          width: 2,
          height: barHeight + 10,
          radius: 1,
          fill: DIAGRAM.cardInk,
          stroke: 'none',
          opacity: 0.45,
        }),
        renderTextBlock({
          lines: [String(Math.round(value * 10) / 10)],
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

  parts.push(
    renderTextBlock({
      lines: ['｜ 目标线'],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      opacity: 0.7,
    }),
  );

  return parts.join('');
}

export const unitEconomicsDefinition: ChartDefinition<'UnitEconomics'> = {
  type: 'UnitEconomics',
  name: '单位经济',
  use: 'LTV / CAC、业务线健康度、目标达成对照',
  fields: 'tableData 的 headers 首列外为业务线，rows 首格为指标、其余为数值',
  dataShape: 'table',
  render,
};
