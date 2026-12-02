import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 现金流图：经营 / 投资 / 筹资三列，各列净额与收支明细。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const groups = [...new Set(items.map((item) => item.group?.trim() || '经营'))];
  const columnWidth = (ctx.area.width - SPACE.xl * (groups.length - 1)) / Math.min(groups.length, 3);
  const summaryH = 56;
  const headH = 44;
  const perGroup = groups.slice(0, 3).map((group) => items.filter((item) => (item.group?.trim() || '经营') === group));
  const maxRows = Math.max(...perGroup.map((group) => group.length));
  const rowH = Math.min(48, (ctx.area.height - headH - summaryH - SPACE.md) / Math.max(1, maxRows));
  const top = ctx.area.y + headH + (ctx.area.height - headH - summaryH - SPACE.md - rowH * maxRows) / 2;
  const parts: string[] = [ctx.title()];

  groups.slice(0, 3).forEach((group, groupIndex) => {
    const members = perGroup[groupIndex]!;
    const x = ctx.area.x + (columnWidth + SPACE.xl) * groupIndex;
    const family = familyOf(ctx.color(groupIndex));
    const net = members.reduce((sum, item) => sum + item.value!, 0);

    parts.push(
      renderTextBlock({
        lines: [truncateText(group, columnWidth, FONT.archGroup)],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${net >= 0 ? '+' : ''}${net.toLocaleString('zh-CN')}`],
        x: x + columnWidth / 2,
        y: ctx.area.y + headH,
        fontSize: FONT.nodeLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: net >= 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor,
        anchor: 'middle',
        weight: 700,
      }),
    );

    members.forEach((item, index) => {
      const y = top + rowH * index;
      const inflow = item.value! >= 0;
      const amount = Math.abs(item.value!);
      const width = columnWidth * Math.min(1, amount / Math.max(1, ...members.map((member) => Math.abs(member.value!))));
      parts.push(
        renderSurface({
          path: shapePath('rect', Math.max(width, 6), rowH * 0.34, options.seed + index, options.isHandDrawn, 5),
          x,
          y: y + rowH * 0.33,
          fill: inflow ? family.accent : DIAGRAM.connector,
          opacity: inflow ? 0.62 : 0.4,
        }),
        renderTextBlock({
          lines: [truncateText(item.label, columnWidth * 0.5, FONT.archItem)],
          x,
          y: y + FONT.archItem,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
        }),
        renderTextBlock({
          lines: [`${item.value! >= 0 ? '+' : ''}${item.value!.toLocaleString('zh-CN')}`],
          x: x + columnWidth,
          y: y + FONT.archItem,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: inflow ? DIAGRAM.cardInk : DIAGRAM.cardDescInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  const net = items.reduce((sum, item) => sum + item.value!, 0);
  const bandY = ctx.area.y + ctx.area.height - summaryH;
  const netFamily = familyOf(ctx.color(net >= 0 ? 3 : 4));
  parts.push(
    renderSurface({
      path: shapePath('rect', ctx.area.width, summaryH - SPACE.md, options.seed + 11, options.isHandDrawn, 10),
      x: ctx.area.x,
      y: bandY,
      fill: netFamily.accent,
      opacity: 0.1,
    }),
    renderTextBlock({
      lines: [`净现金流 ${net >= 0 ? '+' : ''}${net.toLocaleString('zh-CN')}`],
      x: ctx.area.x + ctx.area.width / 2,
      y: bandY + (summaryH - SPACE.md) / 2 + FONT.nodeLabel * 0.35,
      fontSize: FONT.nodeLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: netFamily.accent,
      anchor: 'middle',
      weight: 700,
    }),
  );

  return parts.join('');
}

export const cashflowDiagramDefinition: ChartDefinition<'CashflowDiagram'> = {
  type: 'CashflowDiagram',
  name: '现金流图',
  use: '经营投资筹资三类现金流、月度收支结构、资金来源去向',
  fields: 'items 的 group 为活动类别、label 为项目、value 为金额（流入正、流出负）',
  dataShape: 'items',
  render,
};
