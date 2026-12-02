import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 市场份额：各品牌份额排成一条，龙头单独着色。
 * 谁的盘子多大、其余归谁，一行看清。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const sorted = [...items].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const total = sorted.reduce((sum, item) => sum + item.value!, 0);
  const leader = sorted[0]!;

  const stripHeight = 46;
  const stripTop = ctx.area.y + FONT.archItem * 2;
  let cursor = ctx.area.x;

  const parts: string[] = [ctx.title()];

  sorted.forEach((item, index) => {
    const share = total > 0 ? item.value! / total : 0;
    const width = Math.max(3, ctx.area.width * share);
    const isLeader = item.id === leader.id;
    const color = isLeader ? ctx.color(0) : ctx.color(index % 6);

    parts.push(
      renderPanel({
        x: cursor,
        y: stripTop,
        width: Math.max(2, width - 2),
        height: stripHeight,
        radius: 6,
        fill: color,
        stroke: 'none',
        opacity: isLeader ? 0.95 : 0.6,
      }),
      renderTextBlock({
        lines: [`${Math.round(share * 100)}%`],
        x: cursor + (width - 2) / 2,
        y: stripTop + stripHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: width > 60 ? DIAGRAM.markInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, 120, FONT.archItem)],
        x: cursor + (width - 2) / 2,
        y: stripTop + stripHeight + FONT.archItem * 1.5,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: isLeader ? 700 : 500,
      }),
    );
    cursor += width;
  });

  // 排行条：龙头置顶，其余按份额排序
  const listTop = stripTop + stripHeight + FONT.archItem * 3;
  const listHeight = ctx.area.height - (listTop - ctx.area.y);
  const rowHeight = Math.min(48, listHeight / sorted.length);
  const maxValue = leader.value ?? 1;

  sorted.forEach((item, index) => {
    const y = listTop + rowHeight * index;
    const isLeader = item.id === leader.id;
    const color = isLeader ? ctx.color(0) : ctx.color(index % 6);
    const labelWidth = Math.min(
      140,
      Math.max(...sorted.map((entry) => ctx.metrics.width(entry.label, FONT.archItem))) + 16,
    );

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: isLeader ? 700 : 500,
      }),
      renderPanel({
        x: ctx.area.x + labelWidth,
        y: y + rowHeight / 2 - 7,
        width: ctx.area.width - labelWidth - 70,
        height: 14,
        radius: 7,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderPanel({
        x: ctx.area.x + labelWidth,
        y: y + rowHeight / 2 - 7,
        width: Math.max(3, ((ctx.area.width - labelWidth - 70) * item.value!) / maxValue),
        height: 14,
        radius: 7,
        fill: color,
        stroke: 'none',
        opacity: isLeader ? 0.95 : 0.7,
      }),
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: ctx.area.x + ctx.area.width,
        y: y + rowHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [`合计 ${Math.round(total)}`],
      x: ctx.area.x,
      y: ctx.area.y + FONT.archItem,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      opacity: 0.8,
    }),
  );

  return parts.join('');
}

export const marketShareDefinition: ChartDefinition<'MarketShare'> = {
  type: 'MarketShare',
  name: '市场份额',
  use: '品牌份额、竞争格局、市场占比',
  fields: 'items 的 label 为品牌、value 为份额数值',
  dataShape: 'items',
  render,
};
