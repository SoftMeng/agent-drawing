import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { layoutTreemap } from '../layout/engines/index.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

interface TreeNode {
  id: string;
  label: string;
  parentId?: string;
  value?: number;
}

/**
 * 矩形树对比：把根的一级分支切成左右两组，各画一棵矩形树。
 * 结构调整前后、两个方案的构成差异，一张图看完。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const roots = items.filter((item) => !item.parentId);
  const topBranches = roots.length === 1
    ? items.filter((item) => item.parentId === roots[0]!.id)
    : roots;

  const half = Math.ceil(topBranches.length / 2);
  const groups = [topBranches.slice(0, half), topBranches.slice(half)].filter(
    (group) => group.length > 0,
  );
  if (groups.length === 0) return '';

  const panelGap = 24;
  const panelWidth = (ctx.area.width - panelGap * (groups.length - 1)) / groups.length;
  const titleBand = FONT.archItem * 1.8;
  const panelHeight = ctx.area.height - titleBand;

  const parts: string[] = [ctx.title()];

  groups.forEach((group, groupIndex) => {
    const x = ctx.area.x + panelWidth * groupIndex + panelGap * groupIndex;
    const ids = new Set(group.map((item) => item.id));
    // 祖先链先遇到分组根就属于这棵子树；全局根不带入任何组
    const subtree = items.filter(
      (item) => ids.has(item.id) || (item.parentId && ancestorsIn(item, items, ids)),
    );

    parts.push(
      renderTextBlock({
        lines: [`组 ${groupIndex + 1} · ${group.length} 个分支`],
        x: x + panelWidth / 2,
        y: ctx.area.y + titleBand * 0.7,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 700,
      }),
    );

    // 父级在子树内就保留连线关系，父级在组外的提升为根
    const subtreeIds = new Set(subtree.map((item) => item.id));
    const layout = layoutTreemap({
      nodes: subtree.map((item) => ({
        id: item.id,
        label: item.label,
        parentId: subtreeIds.has(item.parentId ?? '') ? item.parentId : undefined,
        value: item.value,
      })),
      area: { x, y: ctx.area.y + titleBand, width: panelWidth, height: panelHeight - titleBand },
      spacing: spacingFor(ctx.hints),
      direction: 'vertical',
    });

    const byId = new Map(subtree.map((item) => [item.id, item]));
    // 容器层：分组框 + 标题，叶子画在容器里
    for (const group of layout.groups) {
      const item = byId.get(group.id);
      parts.push(
        renderPanel({
          x: group.box.x + x,
          y: group.box.y + ctx.area.y + titleBand,
          width: group.box.width,
          height: group.box.height,
          radius: 8,
          fill: DIAGRAM.groupFill,
          stroke: DIAGRAM.groupStroke,
          strokeWidth: 1,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + group.id.length,
        }),
      );
      if (item && group.label !== undefined && group.box.height > 40) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(item.label, group.box.width - 16, FONT.archItem)],
            x: group.box.x + x + group.box.width / 2,
            y: group.box.y + ctx.area.y + titleBand + FONT.archItem,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.groupInk,
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
    }
    for (const node of layout.nodes) {
      const item = byId.get(node.id);
      if (!item) continue;
      // 引擎坐标从 0 起：平移进本组的半区
      const box = {
        x: node.box.x + x,
        y: node.box.y + ctx.area.y + titleBand,
        width: node.box.width,
        height: node.box.height,
      };
      const isBranch = ids.has(node.id);
      const color = ctx.color(isBranch ? 0 : 2);
      parts.push(
        renderPanel({
          x: box.x + 1.5,
          y: box.y + 1.5,
          width: Math.max(2, box.width - 3),
          height: Math.max(2, box.height - 3),
          radius: 8,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.4,
          opacity: isBranch ? 0.95 : 0.62,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + node.id.length,
        }),
      );
      if (box.width > 58 && box.height > 30) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(item.label, box.width - 14, FONT.archItem)],
            x: box.x + box.width / 2,
            y: box.y + box.height / 2 + FONT.archItem * 0.34,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
    }
  });

  return parts.join('');
}

/** 祖先链是否全部落在分组里：决定该节点是否属于这棵子树。 */
/** 沿父链回溯：先遇到分组根就属于这棵子树。 */
function ancestorsIn(item: TreeNode, items: TreeNode[], ids: Set<string>): boolean {
  let current = item.parentId;
  const seen = new Set<string>();
  while (current && !seen.has(current)) {
    seen.add(current);
    if (ids.has(current)) return true;
    current = items.find((entry) => entry.id === current)?.parentId;
  }
  return false;
}

export const treemapCompareDefinition: ChartDefinition<'TreemapCompare'> = {
  type: 'TreemapCompare',
  name: '矩形树对比',
  use: '构成对比、方案对照、调整前后差异',
  fields: 'items 的 label 为节点名、parentId 为上级、value 为数值',
  dataShape: 'items',
  render,
};
