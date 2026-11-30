import { tree as d3tree } from 'd3-hierarchy';
import type { HierarchyNode } from 'd3-hierarchy';
import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy } from './hierarchy.js';
import { measureText } from '../../text/metrics.js';
import { clamp } from '../../design/tokens.js';

const NODE_HEIGHT = 38;
const FONT_SIZE = 14;
const H_PAD = 16;
const MIN_NODE_W = 74;
const MAX_NODE_W = 190;
const LEVEL_GAP = 56;
const MIN_GAP = 18;
const CURVE_STEPS = 16;
const JUNCTION_W = 18;

/**
 * 平衡思维导图：根居中，末级分支左右对开，层级向外推进。
 * 卡片宽度按文字实测，层距按卡片边缘留白，曲线连接由引擎采样成折线。
 */
export function layoutMindMap(request: TreeRequest): EngineLayout {
  const root = buildHierarchy(request.nodes);
  const layout = d3tree<TreeNodeSpec>().nodeSize([1, 1])(root);

  const branches = layout.children ?? [];
  const split = Math.ceil(branches.length / 2);
  const sides: { side: 'left' | 'right'; nodes: HierarchyNode<TreeNodeSpec>[] }[] = [
    { side: 'right', nodes: branches.slice(0, split) },
    { side: 'left', nodes: branches.slice(split) },
  ];

  // 卡片宽度按文字实测；没有文字的虚拟根只留一个接头
  const rawWidth = new Map<string, number>();
  for (const node of layout.descendants()) {
    const label = node.data.label.trim();
    const width = request.measure ? request.measure(label, FONT_SIZE) : measureText(label, FONT_SIZE);
    rawWidth.set(
      node.data.id,
      label ? clamp(width + H_PAD * 2, MIN_NODE_W, MAX_NODE_W) : JUNCTION_W,
    );
  }

  // 每层的最大半宽决定层距
  const halfByDepth = new Map<number, number>();
  for (const node of layout.descendants()) {
    if (node.data.id === layout.data.id) continue;
    const half = (rawWidth.get(node.data.id) ?? 0) / 2;
    halfByDepth.set(node.depth, Math.max(halfByDepth.get(node.depth) ?? 0, half));
  }
  const depths = [...halfByDepth.keys()].sort((a, b) => a - b);

  const centerRaw = rawWidth.get(layout.data.id) ?? JUNCTION_W;
  const sumHalf =
    centerRaw / 2 + depths.reduce((sum, depth) => sum + (halfByDepth.get(depth) ?? 0), 0);
  const gap = clamp(
    (request.area.width - 2 * sumHalf) / Math.max(1, depths.length),
    MIN_GAP,
    LEVEL_GAP,
  );
  // 宽度撑破画布时整体收紧，文字由卡片层截断兜底
  const needed = 2 * sumHalf + gap * depths.length;
  const scale =
    needed > request.area.width
      ? Math.max(0.4, (request.area.width - MIN_GAP * depths.length) / (2 * sumHalf))
      : 1;
  const widthOf = (id: string) => (rawWidth.get(id) ?? JUNCTION_W) * scale;

  // 层心距：卡片边缘之间留出曲线空间
  const levelEdge = new Map<number, number>();
  let edge = (centerRaw * scale) / 2;
  let prevHalf = (centerRaw * scale) / 2;
  for (const depth of depths) {
    const half = (halfByDepth.get(depth) ?? 0) * scale;
    edge += prevHalf + gap + half;
    levelEdge.set(depth, edge);
    prevHalf = half;
  }

  // 侧内叶序：d3 的 x 轴即叶序，左右两侧互为镜像
  const sideBox = new Map<'left' | 'right', { min: number; max: number }>();
  for (const group of sides) {
    const xs = group.nodes.flatMap((branch) => branch.descendants().map((node) => node.x ?? 0));
    if (xs.length === 0) continue;
    sideBox.set(group.side, { min: Math.min(...xs), max: Math.max(...xs) });
  }

  const centerX = request.area.x + request.area.width / 2;
  const centerY = request.area.y + request.area.height / 2;

  const placed: {
    node: HierarchyNode<TreeNodeSpec>;
    x: number;
    depth: number;
    side: 'left' | 'right';
  }[] = [];
  for (const group of sides) {
    for (const branch of group.nodes) {
      branch.each((node) => {
        placed.push({ node, x: node.x ?? 0, depth: node.depth, side: group.side });
      });
    }
  }

  const nodeBox = new Map<string, { x: number; y: number; width: number; height: number }>();
  for (const item of placed) {
    const width = widthOf(item.node.data.id);
    const range = sideBox.get(item.side);
    const t =
      range && range.max > range.min ? (item.x - range.min) / (range.max - range.min) : 0.5;
    const usable = request.area.height - NODE_HEIGHT;
    const y =
      item.side === 'right'
        ? request.area.y + NODE_HEIGHT / 2 + t * usable
        : request.area.y + request.area.height - NODE_HEIGHT / 2 - t * usable;
    const offset = levelEdge.get(item.depth) ?? gap;
    const x = item.side === 'right' ? centerX + offset + width / 2 : centerX - offset - width / 2;
    nodeBox.set(item.node.data.id, {
      x: x - width / 2,
      y: y - NODE_HEIGHT / 2,
      width,
      height: NODE_HEIGHT,
    });
  }

  const centerWidth = widthOf(layout.data.id);
  const nodes: EngineNode[] = [
    {
      id: layout.data.id,
      box: {
        x: centerX - centerWidth / 2,
        y: centerY - NODE_HEIGHT / 2,
        width: centerWidth,
        height: NODE_HEIGHT,
      },
    },
    ...placed.map((item) => ({ id: item.node.data.id, box: nodeBox.get(item.node.data.id)! })),
  ];

  const edges: EngineEdge[] = placed.map((item) => {
    const parentId = item.node.parent?.data.id ?? layout.data.id;
    const parentBox = nodeBox.get(parentId) ?? nodes[0]!.box;
    const childBox = nodeBox.get(item.node.data.id)!;
    const right = item.side === 'right';
    const start = {
      x: right ? parentBox.x + parentBox.width : parentBox.x,
      y: parentBox.y + parentBox.height / 2,
    };
    const end = {
      x: right ? childBox.x : childBox.x + childBox.width,
      y: childBox.y + childBox.height / 2,
    };
    return {
      id: `e-${item.node.data.id}`,
      from: parentId,
      to: item.node.data.id,
      points: curve(start, end),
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

/** 三次贝塞尔采样成折线：思维导图的柔和曲线。 */
function curve(start: { x: number; y: number }, end: { x: number; y: number }) {
  const dx = end.x - start.x;
  const c1 = { x: start.x + dx * 0.45, y: start.y };
  const c2 = { x: end.x - dx * 0.45, y: end.y };
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i <= CURVE_STEPS; i += 1) {
    const t = i / CURVE_STEPS;
    const u = 1 - t;
    points.push({
      x:
        u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * end.x,
      y:
        u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * end.y,
    });
  }
  return points;
}
