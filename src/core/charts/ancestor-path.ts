import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const CHIP_HEIGHT = 26;
const CHIP_GAP = 6;

/**
 * 路径分解图：每个叶子一行「从根到叶」的面包屑链。
 * 同一个结论可以由几条不同路径达成，路径之间怎么分叉一目了然。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const byId = new Map(items.map((item) => [item.id, item]));
  const childrenOf = new Map<string, string[]>();
  for (const item of items) {
    if (item.parentId && byId.has(item.parentId)) {
      childrenOf.set(item.parentId, [...(childrenOf.get(item.parentId) ?? []), item.id]);
    }
  }

  const paths: string[][] = [];
  const walk = (id: string, path: string[]) => {
    const children = childrenOf.get(id) ?? [];
    if (children.length === 0) {
      paths.push([...path, id]);
      return;
    }
    for (const child of children) walk(child, [...path, id]);
  };
  for (const item of items) {
    if (!item.parentId || !byId.has(item.parentId)) walk(item.id, []);
  }
  if (paths.length === 0) return '';

  const rowHeight = Math.min(
    CHIP_HEIGHT + CHIP_GAP + 10,
    (ctx.area.height - FONT.axisLabel * 2) / paths.length,
  );
  const originY = ctx.area.y + Math.max(0, (ctx.area.height - rowHeight * paths.length) / 2);
  // 列宽按层级数铺开：内容区尽量占满
  const maxDepth = Math.max(...paths.map((path) => path.length));
  const chipWidth = Math.min(
    190,
    (ctx.area.width - SPACE.md * (maxDepth - 1)) / maxDepth,
  );
  const stepX = chipWidth + SPACE.md;

  const parts: string[] = [ctx.title()];

  paths.forEach((path, index) => {
    const y = originY + rowHeight * index + rowHeight / 2;
    const depthColor = path.length - 1;
    path.forEach((id, step) => {
      const item = byId.get(id)!;
      const x = ctx.area.x + step * stepX;
      const isLeaf = step === path.length - 1;
      parts.push(
        renderPanel({
          x,
          y: y - CHIP_HEIGHT / 2,
          width: chipWidth,
          height: CHIP_HEIGHT,
          radius: 13,
          fill: isLeaf ? ctx.color(depthColor % 6) : DIAGRAM.groupFill,
          stroke: isLeaf ? 'none' : DIAGRAM.groupStroke,
          strokeWidth: 1,
          opacity: isLeaf ? 0.85 : 1,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + step,
        }),
        renderTextBlock({
          lines: [truncateText(item.label, chipWidth - 16, FONT.axisLabel)],
          x: x + chipWidth / 2,
          y: y + FONT.axisLabel * 0.35,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: isLeaf ? DIAGRAM.markInk : DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 500,
        }),
      );
    });
  });

  return parts.join('');
}

export const ancestorPathDefinition: ChartDefinition<'AncestorPath'> = {
  type: 'AncestorPath',
  name: '路径分解图',
  use: '达成路径对照、决策分支展开、面包屑分解',
  fields: 'items 的 label 为节点名、parentId 为上级（每个叶子一条路径）',
  dataShape: 'items',
  render,
};
