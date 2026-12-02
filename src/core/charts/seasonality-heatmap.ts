import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick } from './axis-kit.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

/**
 * 季节性热力图：年份一行，月份一列，颜色深浅是当月指标。
 * 「每年几月是旺季」这类问题，比折线图快得多。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const years: string[] = [];
  const cell = new Map<string, number>();
  for (const item of items) {
    const year = item.group?.trim() || '今年';
    if (!years.includes(year)) years.push(year);
    cell.set(`${year}@${item.label.trim()}`, item.value!);
  }

  const max = Math.max(...items.map((item) => item.value!));
  const gridHeight = ctx.area.height - FONT.axisLabel * 2.2;
  const rowHeight = Math.min(56, gridHeight / years.length);
  const labelWidth = Math.min(
    120,
    Math.max(...years.map((year) => ctx.metrics.width(year, FONT.archItem))) + SPACE.lg,
  );
  const colWidth = (ctx.area.width - labelWidth) / MONTHS.length;
  const originY = ctx.area.y + Math.max(0, (gridHeight - rowHeight * years.length) / 2);

  const parts: string[] = [ctx.title()];

  MONTHS.forEach((month, index) => {
    parts.push(
      renderTextBlock({
        lines: [month],
        x: ctx.area.x + labelWidth + colWidth * (index + 0.5),
        y: originY - 8,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.72,
      }),
    );
  });

  years.forEach((year, rowIndex) => {
    const y = originY + rowHeight * rowIndex;
    parts.push(
      renderTextBlock({
        lines: [year],
        x: ctx.area.x,
        y: y + rowHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    MONTHS.forEach((month, colIndex) => {
      const value = cell.get(`${year}@${month}`);
      const strength = value === undefined ? 0 : value / (max || 1);
      parts.push(
        renderPanel({
          x: ctx.area.x + labelWidth + colWidth * colIndex + 2,
          y: y + 2,
          width: colWidth - 4,
          height: rowHeight - 4,
          radius: 6,
          fill: value === undefined ? DIAGRAM.emptyCell : tint(theme.primaryColor, 0.88 - strength * 0.78),
          stroke: 'none',
          handDrawn: options.isHandDrawn,
          seed: options.seed + rowIndex * 12 + colIndex,
        }),
      );
      if (value !== undefined) {
        parts.push(
          renderTextBlock({
            lines: [formatTick(value)],
            x: ctx.area.x + labelWidth + colWidth * (colIndex + 0.5),
            y: y + rowHeight / 2 + FONT.axisLabel * 0.35,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: strength > 0.5 ? DIAGRAM.markInk : theme.mutedColor,
            anchor: 'middle',
            weight: 500,
          }),
        );
      }
    });
  });

  return parts.join('');
}

export const seasonalityHeatmapDefinition: ChartDefinition<'SeasonalityHeatmap'> = {
  type: 'SeasonalityHeatmap',
  name: '季节性热力图',
  use: '跨年季节性对比、旺季定位、月度节奏',
  fields: 'items 的 label 为月份（1月…12月）、group 为年份、value 为指标',
  dataShape: 'items',
  render,
};
