import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 资产负债表：资产与负债两列对照，底部净资产汇总带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const sides = [...new Set(items.map((item) => item.group?.trim() || '资产'))];
  const leftItems = items.filter((item) => (item.group?.trim() || '资产') === sides[0]);
  const rightItems = items.filter((item) => (item.group?.trim() || '资产') === sides[1]);
  const leftTotal = leftItems.reduce((sum, item) => sum + item.value!, 0);
  const rightTotal = rightItems.reduce((sum, item) => sum + item.value!, 0);
  const max = Math.max(...items.map((item) => item.value!), 1);

  const columnWidth = (ctx.area.width - SPACE.xxl) / 2;
  const headH = 40;
  const summaryH = 64;
  const rowH = Math.min(52, (ctx.area.height - headH - summaryH - SPACE.lg) / Math.max(1, Math.max(leftItems.length, rightItems.length)));
  const top = ctx.area.y + headH + (ctx.area.height - headH - summaryH - SPACE.lg - rowH * Math.max(leftItems.length, rightItems.length)) / 2;
  const parts: string[] = [ctx.title()];

  const renderSide = (sideItems: typeof items, name: string, x: number, familyIndex: number) => {
    const family = familyOf(ctx.color(familyIndex));
    const total = sideItems.reduce((sum, item) => sum + item.value!, 0);
    const column: string[] = [
      renderTextBlock({
        lines: [name],
        x: x + SPACE.sm,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${total.toLocaleString('zh-CN')}`],
        x: x + columnWidth - SPACE.sm,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
        weight: 700,
      }),
    ];

    sideItems.forEach((item, index) => {
      const y = top + rowH * index;
      const width = columnWidth * (item.value! / max);
      column.push(
        renderSurface({
          path: shapePath('rect', Math.max(width, 6), rowH * 0.42, options.seed + index, options.isHandDrawn, 6),
          x,
          y: y + rowH * 0.29,
          fill: family.accent,
          opacity: 0.16 + 0.5 * (item.value! / max),
        }),
        renderTextBlock({
          lines: [truncateText(item.label, columnWidth * 0.52, FONT.archItem)],
          x: x + SPACE.sm,
          y: y + rowH * 0.5 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
        }),
        renderTextBlock({
          lines: [item.value!.toLocaleString('zh-CN')],
          x: x + columnWidth - SPACE.sm,
          y: y + rowH * 0.5 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
    return column.join('');
  };

  parts.push(renderSide(leftItems, sides[0] ?? '资产', ctx.area.x, 0));
  parts.push(renderSide(rightItems, sides[1] ?? '负债', ctx.area.x + columnWidth + SPACE.xxl, 2));

  const net = leftTotal - rightTotal;
  const bandY = ctx.area.y + ctx.area.height - summaryH;
  const family = familyOf(ctx.color(net >= 0 ? 3 : 4));
  parts.push(
    renderSurface({
      path: shapePath('rect', ctx.area.width, summaryH - SPACE.md, options.seed + 7, options.isHandDrawn, 10),
      x: ctx.area.x,
      y: bandY,
      fill: family.accent,
      opacity: 0.1,
    }),
    renderTextBlock({
      lines: [`净资产 ${net.toLocaleString('zh-CN')}`],
      x: ctx.area.x + ctx.area.width / 2,
      y: bandY + (summaryH - SPACE.md) / 2 + FONT.nodeLabel * 0.35,
      fontSize: FONT.nodeLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: family.accent,
      anchor: 'middle',
      weight: 700,
    }),
  );

  return parts.join('');
}

export const balanceSheetChartDefinition: ChartDefinition<'BalanceSheetChart'> = {
  type: 'BalanceSheetChart',
  name: '资产负债对照表',
  use: '资产负债结构、权益对照、两侧科目盘点',
  fields: 'items 的 group 为「资产 / 负债」两侧、label 为科目、value 为金额',
  dataShape: 'items',
  render,
};
