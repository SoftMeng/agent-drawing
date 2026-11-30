import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { readableText, tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 列标题带高度。 */
const HEADER = 26;

/**
 * 马赛克图：列宽按列总量成比例，列内分段按占比纵向堆叠。
 * 一眼看出「谁的体量大、里面各占多少」。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number' && item.value! > 0);
  if (items.length === 0) return '';

  const { font } = options;

  const columns: { id: string; items: typeof items; total: number }[] = [];
  for (const item of items) {
    const id = item.group?.trim() || '整体';
    const column = columns.find((entry) => entry.id === id);
    if (column) {
      column.items.push(item);
      column.total += item.value!;
    } else {
      columns.push({ id, items: [item], total: item.value! });
    }
  }
  const grandTotal = columns.reduce((sum, column) => sum + column.total, 0);
  if (grandTotal <= 0) return '';

  const plotHeight = ctx.area.height - HEADER;
  const parts: string[] = [ctx.title()];
  let cursorX = ctx.area.x;

  columns.forEach((column, columnIndex) => {
    const width = (ctx.area.width * column.total) / grandTotal;
    const color = ctx.color(columnIndex % 6);

    parts.push(
      renderTextBlock({
        lines: [
          truncateText(
            `${column.id} · ${Math.round((column.total / grandTotal) * 100)}%`,
            width - 8,
            FONT.archItem,
          ),
        ],
        x: cursorX + width / 2,
        y: ctx.area.y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'middle',
        weight: 600,
      }),
    );

    let cursorY = ctx.area.y + HEADER;
    for (const [index, item] of column.items.entries()) {
      const height = (plotHeight * item.value!) / column.total;
      const fill = index % 2 === 0 ? color : tint(color, 0.35);

      parts.push(
        renderPanel({
          x: cursorX,
          y: cursorY,
          width: Math.max(1, width - 2),
          height: Math.max(1, height - 2),
          radius: 4,
          fill,
          stroke: 'none',
        }),
      );

      if (height >= 26 && width >= 44) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(item.label, width - 16, FONT.axisLabel)],
            x: cursorX + width / 2,
            y: cursorY + height / 2 + FONT.axisLabel * 0.34,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(fill, DIAGRAM.cardInk),
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
      cursorY += height;
    }

    cursorX += width;
  });

  return parts.join('');
}

export const marimekkoDefinition: ChartDefinition<'Marimekko'> = {
  type: 'Marimekko',
  name: '马赛克图',
  use: '交叉构成、渠道结构、体量与占比同时看',
  fields: 'items 的 label 为分段名、group 为列名、value 为数量',
  dataShape: 'items',
  render,
};
