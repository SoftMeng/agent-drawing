import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 分割条：每行一根对半分割的条，左右各属一方。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.lg) / items.length);
  const barX = ctx.area.x + 160;
  const barW = ctx.area.width - 160 - 110;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const left = item.value ?? 0;
    const right = item.secondary ?? 0;
    const total = left + right || 1;
    const leftColor = familyOf(ctx.color(index % 6)).accent;
    const rightColor = familyOf(ctx.color((index + 3) % 6)).accent;
    const y = ctx.area.y + rowH * index;
    const barHeight = Math.min(30, rowH * 0.44);
    const leftWidth = barW * (left / total);

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 150, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', leftWidth, barHeight, options.seed + index, options.isHandDrawn, 8),
        x: barX,
        y: y + (rowH - barHeight) / 2,
        fill: leftColor,
      }),
      renderSurface({
        path: shapePath('rect', barW - leftWidth, barHeight, options.seed + index + 1, options.isHandDrawn, 8),
        x: barX + leftWidth,
        y: y + (rowH - barHeight) / 2,
        fill: rightColor,
        opacity: 0.55,
      }),
      renderTextBlock({
        lines: [`${left} · ${Math.round((left / total) * 100)}%`],
        x: barX + Math.min(leftWidth / 2, 90),
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(leftColor),
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${right} · ${Math.round((right / total) * 100)}%`],
        x: barX + leftWidth + Math.min((barW - leftWidth) / 2, 90),
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const splitBarDefinition: ChartDefinition<'SplitBar'> = {
  type: 'SplitBar',
  name: '分割条形图',
  use: '两方占比对比、分配核对、阵营划分',
  fields: 'items 的 label 为条目、value 为左侧量、secondary 为右侧量',
  dataShape: 'items',
  render,
};
