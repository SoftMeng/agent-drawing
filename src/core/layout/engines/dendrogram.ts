import type { HierarchyNode } from 'd3-hierarchy';
import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy } from './hierarchy.js';
import { clamp } from '../../design/tokens.js';

const MIN_CARD_W = 64;
const MAX_CARD_W = 170;
const CARD_H = 34;
const LEAF_GAP = 26;

/**
 * 树状图：叶子等距排开并对齐，内部节点落在子节点中点，
 * 连接线走「竖—横」两段，正交无拐角噪声。
 */
export function layoutDendrogram(request: TreeRequest): EngineLayout {
  const root = buildHierarchy(request.nodes);
  const leaves = root.leaves();
  const leafCount = Math.max(1, leaves.length);
  const depth = Math.max(1, root.height + 1);

  let cardWidth = clamp(
    (request.area.width - (leafCount - 1) * LEAF_GAP) / leafCount,
    MIN_CARD_W,
    MAX_CARD_W,
  );
  const step = leafCount > 1 ? (request.area.width - cardWidth) / (leafCount - 1) : 0;
  if (step > 0 && step < cardWidth) cardWidth = step;

  const levelHeight = depth > 1 ? (request.area.height - CARD_H) / (depth - 1) : 0;
  const rootY = request.area.y + CARD_H / 2;

  // 叶子等距，内节点取子节点中点
  const centers = new Map<string, number>();
  leaves.forEach((leaf, index) => {
    const x = leafCount > 1 ? request.area.x + cardWidth / 2 + index * step : request.area.x + request.area.width / 2;
    centers.set(leaf.data.id, x);
  });
  const assign = (node: HierarchyNode<TreeNodeSpec>): number => {
    const known = centers.get(node.data.id);
    if (known !== undefined) return known;
    const childXs = node.children!.map((child) => assign(child));
    const center = (Math.min(...childXs) + Math.max(...childXs)) / 2;
    centers.set(node.data.id, center);
    return center;
  };
  root.each(assign);

  const boxOf = (node: HierarchyNode<TreeNodeSpec>) => {
    const x = centers.get(node.data.id) ?? request.area.x + request.area.width / 2;
    const y = rootY + node.depth * levelHeight;
    return { x: x - cardWidth / 2, y: y - CARD_H / 2, width: cardWidth, height: CARD_H };
  };

  const nodes: EngineNode[] = root
    .descendants()
    .filter((node) => node.data.id !== '__root__')
    .map((node) => ({ id: node.data.id, box: boxOf(node) }));

  const edges: EngineEdge[] = root
    .descendants()
    .filter((node) => node.parent && node.data.id !== '__root__' && node.parent.data.id !== '__root__')
    .map((node) => {
      const parentBox = boxOf(node.parent!);
      const childBox = boxOf(node);
      // 内部节点是竖线上的结点，末端落在它的中点；叶子末端落在卡片顶边
      const start = {
        x: parentBox.x + parentBox.width / 2,
        y: parentBox.y + parentBox.height / 2,
      };
      const end = {
        x: childBox.x + childBox.width / 2,
        y: node.children ? childBox.y + childBox.height / 2 : childBox.y,
      };
      return {
        id: `e-${node.data.id}`,
        from: node.parent!.data.id,
        to: node.data.id,
        points: [start, { x: start.x, y: end.y }, end],
      };
    });

  return {
    nodes,
    edges,
    groups: [],
    width: request.area.width,
    height: request.area.height,
  };
}
