import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 预算差异：每行预算灰条 + 实际彩条，右侧差异百分比。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => Math.max(item.value!, item.secondary!)));
  const rows = Math.min(items.length, 9);
  const rowH = Math.min(72, (ctx.area.height - SPACE.sm) / rows);
  const top = ctx.area.y + (ctx.area.height - rowH * rows) / 2;
  const barX = ctx.area.x + Math.min(170, ctx.area.width * 0.24);
  const barW = ctx.area.width * 0.52;
  const parts: string[] = [ctx.title()];

  items.slice(0, rows).forEach((item, index) => {
    const y = top + rowH * index;
    const centerY = y + rowH / 2;
    const over = item.value! > item.secondary!;
    const color = over ? options.theme.dangerColor : familyOf(ctx.color(3)).accent;
    const diff = ((item.value! - item.secondary!) / item.secondary!) * 100;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, barX - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: centerY + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', barW * (item.secondary! / max), 10, options.seed + index, options.isHandDrawn, 5),
        x: barX,
        y: centerY - 12,
        fill: DIAGRAM.emptyCell,
      }),
      renderSurface({
        path: shapePath('rect', barW * (item.value! / max), 10, options.seed + index + 1, options.isHandDrawn, 5),
        x: barX,
        y: centerY + 2,
        fill: color,
        opacity: 0.8,
      }),
      renderTextBlock({
        lines: [`实际 ${item.value!.toLocaleString('zh-CN')} / 预算 ${item.secondary!.toLocaleString('zh-CN')}`],
        x: barX + barW + SPACE.md,
        y: centerY - FONT.archItemMin * 0.15,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
      renderTextBlock({
        lines: [`${diff >= 0 ? '+' : ''}${Math.round(diff)}%`],
        x: ctx.area.x + ctx.area.width,
        y: centerY + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'end',
        weight: 700,
      }),
    );
  });

  return parts.join('');
}

export const budgetVarianceDefinition: ChartDefinition<'BudgetVariance'> = {
  type: 'BudgetVariance',
  name: '预算差异图',
  use: '预算与实际对比、超支预警、开支审查',
  fields: 'items 的 label 为科目、value 为实际、secondary 为预算',
  dataShape: 'items',
  render,
};
