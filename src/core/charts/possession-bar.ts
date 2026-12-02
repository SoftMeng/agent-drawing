import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 控球率：每场一根两段条，按两队控球时间分割。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const games = [...new Set(items.map((item) => item.group?.trim() || '本场'))];
  const rowH = Math.min(96, (ctx.area.height - SPACE.lg) / games.length);
  const top = ctx.area.y + (ctx.area.height - rowH * games.length) / 2;
  const barX = ctx.area.x + 148;
  const barW = ctx.area.width - 148 - 120;
  const parts: string[] = [ctx.title()];

  games.forEach((game, index) => {
    const members = items.filter((item) => (item.group?.trim() || '本场') === game);
    const total = members.reduce((sum, member) => sum + (member.value ?? 0), 0) || 1;
    const first = members[0]!;
    const share = (first.value ?? 0) / total;
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = top + rowH * index;
    const barHeight = Math.min(28, rowH * 0.44);

    parts.push(
      renderTextBlock({
        lines: [truncateText(game, 138, FONT.archItem)],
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
        path: shapePath('rect', barW * share, barHeight, options.seed + index, options.isHandDrawn, 8),
        x: barX,
        y: y + (rowH - barHeight) / 2,
        fill: color,
      }),
      renderSurface({
        path: shapePath('rect', barW * (1 - share), barHeight, options.seed + index + 1, options.isHandDrawn, 8),
        x: barX + barW * share,
        y: y + (rowH - barHeight) / 2,
        fill: DIAGRAM.connector,
        opacity: 0.6,
      }),
      renderTextBlock({
        lines: [`${first.label} ${Math.round(share * 100)}%`],
        x: barX + Math.max(24, (barW * share) / 2),
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: share > 0.12 ? ctx.ink(color) : DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [members[1]?.label?.trim() ? `${members[1]!.label.trim()} ${Math.round((1 - share) * 100)}%` : ''],
        x: barX + barW * share + Math.min((barW * (1 - share)) / 2, 90),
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

export const possessionBarDefinition: ChartDefinition<'PossessionBar'> = {
  type: 'PossessionBar',
  name: '控球率条',
  use: '控球对比、份额划分、时间分配',
  fields: 'items 的 group 为场次、label 为队伍、value 为控球时间',
  dataShape: 'items',
  render,
};
