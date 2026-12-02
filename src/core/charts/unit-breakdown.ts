import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 单位经济：单位收入带 → 成本分项堆叠 → 单位贡献带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number' && item.value > 0);
  if (items.length === 0) return '';

  const revenue = items[0]!.value!;
  const lastLabel = items.at(-1)!.label.trim();
  const declaredProfit = items.length > 2 && /贡献|利润|profit/i.test(lastLabel) ? items.at(-1)!.value! : undefined;
  const costs = declaredProfit !== undefined ? items.slice(1, -1) : items.slice(1);
  const totalCost = costs.reduce((sum, item) => sum + item.value!, 0);
  const profit = declaredProfit ?? revenue - totalCost;
  const scaleMax = Math.max(revenue, totalCost, profit) || 1;
  const barW = Math.min(560, ctx.area.width * 0.56);
  const barX = ctx.area.x + (ctx.area.width - barW) / 2;
  const headH = 36;
  const barH = 30;
  const rowH = 30;
  const top = ctx.area.y + headH;
  const profitY = top + barH + SPACE.lg;
  const listTop = profitY + barH + SPACE.lg + SPACE.md;
  const listH = Math.max(0, ctx.area.height - (listTop - ctx.area.y) - SPACE.sm);
  const listRows = Math.min(costs.length, Math.max(0, Math.floor(listH / rowH)));
  const accent = familyOf(ctx.color(0)).accent;
  const parts: string[] = [ctx.title()];

  const band = (y: number, value: number, color: string, opacity: number) =>
    renderSurface({
      path: shapePath('rect', barW * (Math.max(0, value) / scaleMax), barH, options.seed + Math.round(y), options.isHandDrawn, 8),
      x: barX,
      y,
      fill: color,
      opacity,
    });

  parts.push(
    renderTextBlock({
      lines: [`${items[0]!.label} ${revenue.toLocaleString('zh-CN')}`],
      x: barX + barW * (revenue / scaleMax) + SPACE.sm,
      y: top + barH / 2 + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
    band(top, revenue, accent, 0.8),
    renderTextBlock({
      lines: [`${declaredProfit !== undefined ? lastLabel : '单位贡献'} ${profit.toLocaleString('zh-CN')}`],
      x: barX + barW * (Math.max(0, profit) / scaleMax) + SPACE.sm,
      y: profitY + barH / 2 + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: profit >= 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor,
      anchor: 'start',
      weight: 700,
    }),
    band(profitY, profit, profit >= 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor, 0.85),
  );

  costs.slice(0, listRows).forEach((item, index) => {
    const y = listTop + rowH * index;
    const color = familyOf(ctx.color((index + 1) % 6)).accent;
    parts.push(
      renderSurface({
        path: shapePath('rect', 10, 10, options.seed + index, options.isHandDrawn, 3),
        x: barX,
        y: y + FONT.archItem * 0.15,
        fill: color,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, barW * 0.4, FONT.archItem)],
        x: barX + SPACE.lg,
        y: y + FONT.archItem * 1.1,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
      }),
      renderSurface({
        path: shapePath('rect', barW * 0.3 * (item.value! / Math.max(...costs.map((cost) => cost.value!))), 8, options.seed + index + 1, options.isHandDrawn, 4),
        x: barX + barW * 0.42,
        y: y + FONT.archItem * 0.2,
        fill: color,
        opacity: 0.7,
      }),
      renderTextBlock({
        lines: [`${item.value!.toLocaleString('zh-CN')} · ${Math.round((item.value! / revenue) * 100)}%`],
        x: barX + barW,
        y: y + FONT.archItem * 1.1,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const unitBreakdownDefinition: ChartDefinition<'UnitBreakdown'> = {
  type: 'UnitBreakdown',
  name: '单位经济图',
  use: '单客收入成本拆解、单位贡献测算、定价分析',
  fields: 'items 首项为单位收入（正），其余为分项成本',
  dataShape: 'items',
  render,
};
