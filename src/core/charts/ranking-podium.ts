import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const MEDAL_ORDER = [1, 0, 2];

/** 领奖台：前三名站台，台高随名次。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items
    .filter((item) => item.label.trim() && typeof item.value === 'number')
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0))
    .slice(0, 3);
  if (items.length === 0) return '';

  const podiumW = Math.min(180, (ctx.area.width - SPACE.xl * 2) / 3);
  const podiumH = ctx.area.height * 0.3;
  const baseY = ctx.area.y + ctx.area.height * 0.78;
  const startX = ctx.area.x + (ctx.area.width - podiumW * 3) / 2;
  const parts: string[] = [ctx.title()];

  items.forEach((item, podiumIndex) => {
    const rank = podiumIndex + 1;
    const order = MEDAL_ORDER.indexOf(podiumIndex);
    const x = startX + order * podiumW;
    const height = podiumH * (rank === 1 ? 1 : rank === 2 ? 0.74 : 0.55);
    const color = familyOf(ctx.color(order)).accent;

    parts.push(
      renderSurface({
        path: shapePath('rect', podiumW - SPACE.md, height, options.seed + order, options.isHandDrawn, 8),
        x: x + SPACE.sm,
        y: baseY - height,
        fill: color,
        opacity: 0.85,
      }),
      renderTextBlock({
        lines: [`${rank}`],
        x: x + podiumW / 2,
        y: baseY - height + 34,
        fontSize: FONT.nodeLabelLarge,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(color),
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [item.label],
        x: x + podiumW / 2,
        y: baseY - height - 46,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${item.value}`],
        x: x + podiumW / 2,
        y: baseY - height - 24,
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

export const rankingPodiumDefinition: ChartDefinition<'RankingPodium'> = {
  type: 'RankingPodium',
  name: '领奖台',
  use: '比赛前三、销售冠军、榜单头名展示',
  fields: 'items 的 label 为选手或团队、value 为分数，取前三名',
  dataShape: 'items',
  render,
};
