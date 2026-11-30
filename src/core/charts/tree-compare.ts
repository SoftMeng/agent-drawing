import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutTree } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import { renderTreeCards, renderTreeLinks } from './tree-kit.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 双树对比：根的一级分支切成左右两组，各画一棵独立的横向树。
 * 结构上的「两边各有什么、哪边更重」一眼分出来。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const roots = items.filter((item) => !item.parentId);
  const branches = roots.length === 1
    ? items.filter((item) => item.parentId === roots[0]!.id)
    : roots;
  const half = Math.ceil(branches.length / 2);
  const groups = [branches.slice(0, half), branches.slice(half)].filter(
    (group) => group.length > 0,
  );
  if (groups.length === 0) return '';

  const parts: string[] = [ctx.title()];
  const panelGap = 20;
  const panelWidth = (ctx.area.width - panelGap * (groups.length - 1)) / groups.length;
  const titleBand = FONT.axisLabel * 2;

  groups.forEach((group, groupIndex) => {
    const x = ctx.area.x + (panelWidth + panelGap) * groupIndex;
    const ids = new Set(group.map((item) => item.id));
    // 祖先链全在分组内才属于这棵子树；全局根不带入任何组
    const subtree = items.filter(
      (item) => ids.has(item.id) || (item.parentId && ancestorsIn(item, items, ids)),
    );

    parts.push(
      renderTextBlock({
        lines: [`组 ${groupIndex + 1} · ${group.length} 个分支`],
        x: x + panelWidth / 2,
        y: ctx.area.y + FONT.axisLabel,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 700,
      }),
    );

    // 每组一棵独立的树：父级在子树内的连线保留，父级在组外的提升为根
    const subtreeIds = new Set(subtree.map((item) => item.id));
    const layout = layoutTree({
      nodes: subtree.map((item) => ({
        id: item.id,
        label: item.label,
        description: item.description,
        parentId: subtreeIds.has(item.parentId ?? '') ? item.parentId : undefined,
      })),
      area: { x, y: ctx.area.y + titleBand, width: panelWidth, height: ctx.area.height - titleBand },
      spacing: densityFactor(ctx.hints),
      direction: 'horizontal',
    });
    // 引擎给出的是自身坐标系：平移进本组的半区并垂直居中
    const offsetX = x + (panelWidth - layout.width) / 2;
    const offsetY = ctx.area.y + titleBand + (ctx.area.height - titleBand - layout.height) / 2;
    const shift = (point: { x: number; y: number }) => ({
      x: point.x + offsetX,
      y: point.y + offsetY,
    });

    parts.push(
      renderTreeLinks(
        layout.edges.map((edge) => ({ ...edge, points: edge.points.map(shift) })),
        {
          color: DIAGRAM.connector,
          strokeWidth: theme.strokeWidth,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + groupIndex,
          sharp: true,
        },
      ),
    );

    parts.push(
      renderTreeCards(
        layout.nodes.flatMap((node) => {
          const item = subtree.find((entry) => entry.id === node.id);
          if (!item) return [];
          return [
            {
              id: node.id,
              label: item.label,
              description: item.description,
              box: { ...node.box, x: node.box.x + offsetX, y: node.box.y + offsetY },
              color: ctx.color(groupIndex * 3 + 1),
            },
          ];
        }),
        {
          theme,
          font,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed,
          fontSize: FONT.archItem,
        },
      ),
    );
  });

  return parts.join('');
}

/** 沿父链回溯：先遇到分组根就属于这棵子树。 */
function ancestorsIn(
  item: { parentId?: string },
  items: { id: string; parentId?: string }[],
  ids: Set<string>,
): boolean {
  let current = item.parentId;
  const seen = new Set<string>();
  while (current && !seen.has(current)) {
    seen.add(current);
    if (ids.has(current)) return true;
    current = items.find((entry) => entry.id === current)?.parentId;
  }
  return false;
}

export const treeCompareDefinition: ChartDefinition<'TreeCompare'> = {
  type: 'TreeCompare',
  name: '双树对比',
  use: '结构对照、左右分区、两套方案比较',
  fields: 'items 的 label 为节点名、parentId 为上级',
  dataShape: 'items',
  render,
};
