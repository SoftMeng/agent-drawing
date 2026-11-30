import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, type LabelStyle } from './matrix-kit.js';
import { sequentialFill } from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

/**
 * 日历对比：两个月的日历并排，每天的颜色是当天的量。
 * 跨月节奏对照，周末与工作日的差别一眼可见。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const months = [...new Set(items.map((item) => item.group?.trim() || '本月'))];
  const max = Math.max(...items.map((item) => item.value!));
  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };

  const parts: string[] = [ctx.title()];
  const panelGap = SPACE.lg;
  const panelWidth = (ctx.area.width - panelGap * (months.length - 1)) / months.length;
  const titleBand = FONT.archItem * 3.6;

  months.forEach((month, monthIndex) => {
    const originX = ctx.area.x + (panelWidth + panelGap) * monthIndex;
    const days = items
      .filter((item) => (item.group?.trim() || '本月') === month)
      .map((item) => ({ day: Number(item.label.replace(/\D/g, '')) || 0, value: item.value! }))
      .filter((entry) => entry.day > 0);
    if (days.length === 0) return;

    const maxDay = Math.max(...days.map((entry) => entry.day));
    const rows = Math.ceil((maxDay + firstWeekdayOffset(month)) / 7);
    const headerWidth = FONT.axisLabel * 1.6;
    const grid = gridGeometry(
      { x: originX, y: ctx.area.y + titleBand, width: panelWidth - headerWidth, height: ctx.area.height - titleBand },
      rows,
      7,
      headerWidth,
      0,
    );

    parts.push(
      renderTextBlock({
        lines: [month],
        x: originX + panelWidth / 2,
        y: ctx.area.y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderColumnLabels(WEEKDAYS, { ...grid, originX: grid.originX }, style),
    );

    const cellFill = (value: number) => sequentialFill(theme.primaryColor, value, max);
    days.forEach((entry) => {
      const index = entry.day - 1 + firstWeekdayOffset(month);
      const row = Math.floor(index / 7);
      const col = index % 7;
      const rect = cellRect(grid, row, col);
      const fill = cellFill(entry.value);
      const size = Math.min(rect.width, rect.height) - 6;
      parts.push(
        renderPanel({
          x: rect.x + (rect.width - size) / 2,
          y: rect.y + (rect.height - size) / 2,
          width: Math.max(4, size),
          height: Math.max(4, size),
          radius: 6,
          fill,
          stroke: 'none',
          handDrawn: options.isHandDrawn,
          seed: options.seed + entry.day,
        }),
        renderTextBlock({
          lines: [String(entry.day)],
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

    // 行标题只在第一块画，避免重复
    if (monthIndex === 0) {
      parts.push(
        renderRowLabels(
          Array.from({ length: rows }, (_, index) => `第 ${index + 1} 周`),
          grid,
          style,
        ),
      );
    }
  });

  return parts.join('');
}

/** 每月 1 号是周几：按月名散列出确定性的偏移（0~6），同输入同输出。 */
function firstWeekdayOffset(month: string): number {
  let hash = 0;
  for (const char of month) hash = (hash * 31 + char.codePointAt(0)!) % 997;
  return hash % 7;
}

export const calendarCompareDefinition: ChartDefinition<'CalendarCompare'> = {
  type: 'CalendarCompare',
  name: '日历对比',
  use: '跨月节奏对照、打卡日历、每日活跃分布',
  fields: 'items 的 label 为几号、group 为月份、value 为当天数值',
  dataShape: 'items',
  render,
};
