import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 分支均衡图：根的每个一级分支有多少子节点，一条横杠一个分支。
 * 「哪条产品线最重、哪条被冷落」从杠杆长度直接读出来。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const byId = new Map(items.map((item) => [item.id, item]));
  const childrenOf = new Map<string, string[]>();
  const roots: string[] = [];
  for (const item of items) {
    if (item.parentId && byId.has(item.parentId)) {
      childrenOf.set(item.parentId, [...(childrenOf.get(item.parentId) ?? []), item.id]);
    } else {
      roots.push(item.id);
    }
  }
  if (roots.length === 0) return '';

  const countSubtree = (id: string, seen = new Set<string>()): number => {
    if (seen.has(id)) return 0;
    seen.add(id);
    return 1 + (childrenOf.get(id) ?? []).reduce((sum, child) => sum + countSubtree(child, seen), 0);
  };

  const branches = (childrenOf.get(roots[0]!) ?? []).map((id) => ({
    id,
    label: byId.get(id)!.label,
    size: countSubtree(id),
  }));
  if (branches.length === 0) return '';

  const scale = niceScale(0, Math.max(...branches.map((branch) => branch.size)));

  const labelWidth = Math.min(
    190,
    Math.max(...branches.map((branch) => ctx.metrics.width(branch.label, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, branches.length, 96);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  branches.forEach((branch, index) => {
    const baseY = top + slot * index + slot / 2;
    const barHeight = Math.min(22, slot * 0.36);
    const color = ctx.color(index % 6);

    parts.push(
      renderTextBlock({
        lines: [truncateText(branch.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
      renderPanel({
        x: plotX,
        y: baseY - barHeight / 2,
        width: Math.max(3, xOf(branch.size) - plotX),
        height: barHeight,
        radius: barHeight / 2,
        fill: color,
        stroke: 'none',
        opacity: 0.85,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
      renderTextBlock({
        lines: [`${branch.size} 项`],
        x: xOf(branch.size) + 8,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'start',
        opacity: 0.85,
      }),
    );
  });

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * branches.length + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.66,
      }),
    );
  }

  return parts.join('');
}

export const branchBalanceDefinition: ChartDefinition<'BranchBalance'> = {
  type: 'BranchBalance',
  name: '分支均衡图',
  use: '一级分支体量、资源倾斜、结构均衡度',
  fields: 'items 的 label 为节点名、parentId 为上级（取根的直属分支）',
  dataShape: 'items',
  render,
};
