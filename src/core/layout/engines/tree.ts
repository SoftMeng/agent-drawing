import { tree as d3tree } from 'd3-hierarchy';
import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy } from './hierarchy.js';
import { clamp } from '../../design/tokens.js';

const MIN_CARD_W = 92;
/** 横向树的卡片更宽：文字横排才有意义 */
const MIN_CARD_W_H = 116;
const MAX_CARD_W = 190;
const MIN_CARD_H = 34;
const MAX_CARD_H = 58;
const MIN_GAP_X = 14;
const MAX_GAP_X = 150;
const BASE_GAP_Y = 64;
const FIT_ROUNDS = 6;

/**
 * 组织架构树：根在上，层级向下展开。
 * 卡片尺寸按可用空间求解，多余空间进间隙 —— 卡片不会被拉成巨块，版面却仍然撑满。
 */
export function layoutTree(request: TreeRequest): EngineLayout {
  const root = buildHierarchy(request.nodes);
  const horizontal = request.direction === 'horizontal';

  const probe = d3tree<TreeNodeSpec>().nodeSize([1, 1])(root);
  const leaves = Math.max(1, probe.leaves().length);
  const depth = Math.max(1, probe.height + 1);

  // 画布语义：竖向时 x 铺叶子、y 铺层级；横向时 x 铺层级、y 铺叶子
  const across = horizontal ? depth : leaves;
  const down = horizontal ? leaves : depth;

  const canvasWidth = clamp(
    (request.area.width - (across - 1) * BASE_GAP_Y) / across,
    horizontal ? MIN_CARD_W_H : MIN_CARD_W,
    MAX_CARD_W,
  );
  const canvasHeight = clamp(
    (request.area.height - (down - 1) * BASE_GAP_Y) / down,
    MIN_CARD_H,
    MAX_CARD_H,
  );

  // d3 坐标轴语义固定：x 铺叶子、y 铺层级；横向模式把画布尺寸对调后求解
  const fitWidth = horizontal ? request.area.height : request.area.width;
  const fitHeight = horizontal ? request.area.width : request.area.height;

  let cardWidth = horizontal ? canvasHeight : canvasWidth;
  let cardHeight = horizontal ? canvasWidth : canvasHeight;
  const minCardWidth = horizontal ? MIN_CARD_H : MIN_CARD_W;
  const gapY =
    depth > 1 ? Math.min((fitHeight - depth * cardHeight) / (depth - 1), BASE_GAP_Y * 2) : 0;

  let separation = cardWidth + MIN_GAP_X;
  let layout = d3tree<TreeNodeSpec>().nodeSize([separation, cardHeight + gapY])(root);

  for (let round = 0; round < FIT_ROUNDS; round += 1) {
    const used = spanOf(layout).width + cardWidth;
    if (used > fitWidth * 1.001) {
      const next = separation * (fitWidth / used);
      if (next >= cardWidth + MIN_GAP_X) {
        separation = next;
      } else {
        cardWidth = Math.max(minCardWidth, cardWidth * (fitWidth / used));
        separation = cardWidth + MIN_GAP_X;
      }
    } else {
      const next = separation * Math.min(fitWidth / used, 1.4);
      if (used >= fitWidth * 0.95 || next > cardWidth + MAX_GAP_X) break;
      separation = next;
    }
    layout = d3tree<TreeNodeSpec>().nodeSize([separation, cardHeight + gapY])(root);
  }

  const span = spanOf(layout);
  const minX = Math.min(...layout.descendants().map((node) => node.x)) - cardWidth / 2;
  const minY = Math.min(...layout.descendants().map((node) => node.y)) - cardHeight / 2;

  const boxOf = (node: { x: number; y: number }) => {
    const x = node.x - minX - cardWidth / 2;
    const y = node.y - minY - cardHeight / 2;
    return horizontal
      ? { x: y, y: x, width: cardHeight, height: cardWidth }
      : { x, y, width: cardWidth, height: cardHeight };
  };

  const nodes: EngineNode[] = layout
    .descendants()
    .filter((node) => node.data.id !== '__root__')
    .map((node) => ({
      id: node.data.id,
      box: boxOf(node),
    }));

  const edges: EngineEdge[] = layout
    .descendants()
    .filter((node) => node.parent && node.data.id !== '__root__' && node.parent.data.id !== '__root__')
    .map((node) => {
      const parent = node.parent!;
      const start = { x: parent.x - minX, y: parent.y - minY + cardHeight / 2 };
      const end = { x: node.x - minX, y: node.y - minY - cardHeight / 2 };
      const midY = (start.y + end.y) / 2;
      const points = [start, { x: start.x, y: midY }, { x: end.x, y: midY }, end];
      const mapped = horizontal
        ? points.map((point) => ({ x: point.y, y: point.x }))
        : points;
      const edge: EngineEdge = {
        id: `e-${node.data.id}`,
        from: parent.data.id,
        to: node.data.id,
        points: mapped,
      };
      if (node.data.edgeLabel) {
        edge.label = node.data.edgeLabel;
        edge.labelPoint = { x: (mapped[0]!.x + mapped[mapped.length - 1]!.x) / 2, y: (mapped[0]!.y + mapped[mapped.length - 1]!.y) / 2 };
      }
      return edge;
    });

  return {
    nodes,
    edges,
    groups: [],
    width: horizontal ? span.height + cardHeight : span.width + cardWidth,
    height: horizontal ? span.width + cardWidth : span.height + cardHeight,
  };
}

/** 树的横向跨度：叶子最外侧的两个节点之间的距离加卡片宽。 */
function spanOf(layout: ReturnType<ReturnType<typeof d3tree<TreeNodeSpec>>>) {
  const xs = layout.descendants().map((node) => node.x);
  const ys = layout.descendants().map((node) => node.y);
  return {
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}
