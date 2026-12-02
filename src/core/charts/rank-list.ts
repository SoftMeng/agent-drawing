import type { ChartContext, ChartDefinition } from './definition.js';
import { renderBadge } from '../primitives/mark.js';
import { renderScoreRow } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 排名列表：名次徽标 + 得分条，按分数降序。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items
    .filter((item) => item.label.trim() && typeof item.value === 'number')
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const rowH = Math.min(54, (ctx.area.height - SPACE.md) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderBadge({
        x: ctx.area.x,
        y: y + rowH / 2 - 13,
        value: index + 1,
        size: 13,
        fill: color,
        textColor: ctx.ink(color),
        fontFamily: options.font.latin,
      }),
      renderScoreRow({
        box: { x: ctx.area.x + 44, y, width: ctx.area.width - 44, height: rowH },
        label: item.label,
        score: item.description?.trim() || `${item.value}`,
        ratio: (item.value ?? 0) / max,
        color,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
  });

  return parts.join('');
}

export const rankListDefinition: ChartDefinition<'RankList'> = {
  type: 'RankList',
  name: '排名列表',
  use: '完整榜单、评分排序、绩效名次',
  fields: 'items 的 label 为条目、value 为分数、description 为分数说明，按分数降序排列',
  dataShape: 'items',
  render,
};
