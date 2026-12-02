import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 互动漏斗：逐级收窄的横条，级间标注转化率。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const rowH = Math.min(64, (ctx.area.height - SPACE.lg) / items.length);
  const barW = ctx.area.width - 168;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const value = item.value ?? 0;
    const ratio = value / max;
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = ctx.area.y + rowH * index;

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
        path: shapePath('rect', Math.max(24, barW * ratio), rowH - 18, options.seed + index, options.isHandDrawn, 8),
        x: ctx.area.x + 160,
        y: y + 9,
        fill: color,
        opacity: 0.9,
      }),
      renderTextBlock({
        lines: [`${value}`],
        x: ctx.area.x + 160 + Math.max(24, barW * ratio) + SPACE.sm,
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (index > 0) {
      const previous = items[index - 1]!.value ?? 0;
      const conversion = previous > 0 ? Math.round((value / previous) * 100) : 0;
      parts.push(
        renderTextBlock({
          lines: [`转化 ${conversion}%`],
          x: ctx.area.x + 160 + Math.max(24, barW * ratio) / 2,
          y: y + 6,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'middle',
        }),
      );
    }
  });

  return parts.join('');
}

export const engagementFunnelDefinition: ChartDefinition<'EngagementFunnel'> = {
  type: 'EngagementFunnel',
  name: '互动漏斗',
  use: '活动转化分析、私域运营漏斗、流失定位',
  fields: 'items 的 label 为阶段、value 为该阶段人数或次数，按顺序排列',
  dataShape: 'items',
  render,
};
