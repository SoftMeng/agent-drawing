import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 中心性排名：节点按得分降序排列，条长即影响力。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items
    .filter((item) => item.label.trim() && typeof item.value === 'number')
    .sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const rowH = Math.min(56, (ctx.area.height - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const score = item.value ?? 0;
    parts.push(
      renderScoreRow({
        box: { x: ctx.area.x, y: ctx.area.y + rowH * index, width: ctx.area.width, height: rowH },
        label: item.label,
        score: item.description?.trim() || `${score}`,
        ratio: score / max,
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
  });

  return parts.join('');
}

export const centralityRankDefinition: ChartDefinition<'CentralityRank'> = {
  type: 'CentralityRank',
  name: '中心性排名',
  use: '关键节点识别、意见领袖筛选、传播枢纽分析',
  fields: 'items 的 label 为节点名、value 为中心性得分、description 为分数说明，按得分降序排列',
  dataShape: 'items',
  render,
};
