import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 一周的列数。 */
const COLS = 7;
/** 单元格边长上限。 */
const MAX_CELL = 64;

/** 日历热力图：按天排格子，颜色深浅表示强度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const max = Math.max(...items.map((item) => item.value!), 1);
  const rows = Math.ceil(items.length / COLS);
  // 格子随画布放大，但不超过上限，避免少量数据时过于夸张
  const cell = Math.max(
    18,
    Math.min(MAX_CELL, (ctx.area.width - 40) / COLS, (ctx.area.height - 80) / Math.max(1, rows)),
  );
  const gridWidth = COLS * cell;
  const gridHeight = rows * cell;
  const left = ctx.area.x + (ctx.area.width - gridWidth) / 2;
  const top = ctx.area.y + Math.max(0, (ctx.area.height - gridHeight) / 2 - 10);

  const parts: string[] = [ctx.title()];

  // 星期表头
  ['一', '二', '三', '四', '五', '六', '日'].forEach((day, index) => {
    parts.push(
      renderTextBlock({
        lines: [day],
        x: left + index * cell + cell / 2,
        y: top - 10,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.7,
      }),
    );
  });

  items.forEach((item, index) => {
    const column = index % COLS;
    const row = Math.floor(index / COLS);
    const ratio = Math.max(0, Math.min(1, item.value! / max));
    const color = ctx.color(0);
    parts.push(
      renderPanel({
        x: left + column * cell,
        y: top + row * cell,
        width: cell - 4,
        height: cell - 4,
        radius: 4,
        fill: ratio > 0.02 ? tint(color, 0.92 - ratio * 0.8) : DIAGRAM.groupFill,
        stroke: ratio > 0.02 ? tint(color, 0.5) : DIAGRAM.groupStroke,
        strokeWidth: 1,
      }),
    );
  });

  // 日期刻度：每七天标一次
  items.forEach((_, index) => {
    if (index % 7 !== 0) return;
    const column = index % COLS;
    const row = Math.floor(index / COLS);
    const ratio = Math.max(0, Math.min(1, items[index]!.value! / max));
    parts.push(
      renderTextBlock({
        lines: [String(index + 1)],
        x: left + column * cell + (cell - 4) / 2,
        y: top + row * cell + (cell - 4) / 2 + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: ratio > 0.5 ? DIAGRAM.markInk : DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const calendarHeatmapDefinition: ChartDefinition<'CalendarHeatmap'> = {
  type: 'CalendarHeatmap',
  name: '日历热力图',
  use: '每日活跃、贡献记录、习惯打卡',
  fields: 'items 按日期顺序排列，value 为当日强度',
  dataShape: 'items',
  render,
};
