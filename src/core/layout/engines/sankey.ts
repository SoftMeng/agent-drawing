import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import { fail } from '../../errors.js';
import type { SpacingRoles } from '../spacing.js';

export interface SankeyNodeSpec {
  id: string;
  label: string;
  value?: number;
}

export interface SankeyLinkSpec {
  id: string;
  from: string;
  to: string;
  value?: number;
}

export interface SankeyRequest {
  nodes: SankeyNodeSpec[];
  links: SankeyLinkSpec[];
  area: Rect;
  spacing: SpacingRoles;
}

/** 节点之间的竖直间隙。 */
const NODE_GAP = 14;
/** 节点条宽度。 */
const NODE_W = 16;
/** 缎带采样点数。 */
const RIBBON_STEPS = 14;

interface Flow {
  node: SankeyNodeSpec;
  depth: number;
  value: number;
  inSum: number;
  outSum: number;
  y: number;
  height: number;
  order: number;
}

/**
 * 桑基图：流量从左到右在节点之间流动。
 * 列位按最长路径确定，列内顺序用重心法迭代收敛，缎带宽度即流量大小。
 */
export function layoutSankey(request: SankeyRequest): EngineLayout {
  const { area, nodes, links } = request;
  if (nodes.length === 0) return { nodes: [], edges: [], groups: [], width: 0, height: 0 };

  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const outgoing = new Map<string, SankeyLinkSpec[]>();
  const incoming = new Map<string, SankeyLinkSpec[]>();
  for (const link of links) {
    if (!nodeById.has(link.from) || !nodeById.has(link.to)) continue;
    outgoing.set(link.from, [...(outgoing.get(link.from) ?? []), link]);
    incoming.set(link.to, [...(incoming.get(link.to) ?? []), link]);
  }

  const linkValue = (link: SankeyLinkSpec): number => {
    if (typeof link.value === 'number' && Number.isFinite(link.value)) return Math.max(0, link.value);
    const source = nodeById.get(link.from);
    const outs = outgoing.get(link.from) ?? [];
    if (typeof source?.value === 'number' && outs.length > 0) {
      return Math.max(0, source.value) / outs.length;
    }
    return 1;
  };

  // 列位：沿最长路径的层数
  const depth = new Map<string, number>();
  const resolveDepth = (id: string, seen: Set<string>): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    if (seen.has(id)) {
      fail('INVALID_HIERARCHY', '桑基图存在环，无法确定流向。', '检查关系是否有回路。');
    }
    seen.add(id);
    const parents = incoming.get(id) ?? [];
    const value = parents.length
      ? Math.max(...parents.map((link) => resolveDepth(link.from, seen) + 1))
      : 0;
    seen.delete(id);
    depth.set(id, value);
    return value;
  };
  for (const node of nodes) resolveDepth(node.id, new Set());

  const flows: Flow[] = nodes.map((node, index) => {
    const outs = outgoing.get(node.id) ?? [];
    const ins = incoming.get(node.id) ?? [];
    const outSum = outs.reduce((sum, link) => sum + linkValue(link), 0);
    const inSum = ins.reduce((sum, link) => sum + linkValue(link), 0);
    const explicit = typeof node.value === 'number' && Number.isFinite(node.value) ? node.value : 0;
    const value = Math.max(explicit, inSum, outSum);
    return {
      node,
      depth: depth.get(node.id) ?? 0,
      value,
      inSum,
      outSum,
      y: 0,
      height: 0,
      order: index,
    };
  });

  const flowById = new Map(flows.map((flow) => [flow.node.id, flow]));

  // 列内顺序：重心法迭代，收敛后按序排布
  const columns = new Map<number, Flow[]>();
  for (const flow of flows) {
    columns.set(flow.depth, [...(columns.get(flow.depth) ?? []), flow]);
  }
  for (const column of columns.values()) column.sort((a, b) => a.order - b.order);

  const barycenter = (flow: Flow, side: 'in' | 'out'): number => {
    const links = side === 'in' ? incoming.get(flow.node.id) ?? [] : outgoing.get(flow.node.id) ?? [];
    if (links.length === 0) return flow.order;
    const positions = links
      .map((link) => {
        const other = flowById.get(side === 'in' ? link.from : link.to);
        return other ? other.order : flow.order;
      })
      .sort((a, b) => a - b);
    return positions[Math.floor(positions.length / 2)]!;
  };

  for (let round = 0; round < 4; round += 1) {
    for (const [, column] of columns) {
      column.sort((a, b) => barycenter(a, 'out') - barycenter(b, 'out'));
      column.forEach((flow, index) => {
        flow.order = index;
      });
    }
    for (const [, column] of columns) {
      column.sort((a, b) => barycenter(a, 'in') - barycenter(b, 'in'));
      column.forEach((flow, index) => {
        flow.order = index;
      });
    }
  }

  // 比例：最满的一列刚好铺满内容区
  const columnTotals = [...columns.values()].map((column) =>
    column.reduce((sum, flow) => sum + flow.value, 0),
  );
  const maxTotal = Math.max(1, ...columnTotals);
  const maxCount = Math.max(1, ...[...columns.values()].map((column) => column.length));
  const scale = (area.height - (maxCount - 1) * NODE_GAP) / maxTotal;

  for (const column of columns.values()) {
    let cursor = area.y;
    for (const flow of column) {
      flow.height = Math.max(6, flow.value * scale);
      flow.y = cursor;
      cursor += flow.height + NODE_GAP;
    }
  }

  const columnKeys = [...columns.keys()].sort((a, b) => a - b);
  const xOf = new Map<number, number>();
  columnKeys.forEach((key, index) => {
    const ratio = columnKeys.length > 1 ? index / (columnKeys.length - 1) : 0;
    xOf.set(key, area.x + NODE_W / 2 + ratio * (area.width - NODE_W));
  });

  const layoutNodes: EngineNode[] = flows.map((flow) => ({
    id: flow.node.id,
    box: {
      x: xOf.get(flow.depth)! - NODE_W / 2,
      y: flow.y,
      width: NODE_W,
      height: flow.height,
    },
  }));

  const outCursor = new Map<string, number>();
  const inCursor = new Map<string, number>();
  const edges: EngineEdge[] = [];

  for (const link of links) {
    const source = flowById.get(link.from);
    const target = flowById.get(link.to);
    if (!source || !target) continue;
    const value = linkValue(link);
    const thickness = Math.max(1.5, value * scale);

    const outStart = outCursor.get(link.from) ?? 0;
    const inStart = inCursor.get(link.to) ?? 0;
    outCursor.set(link.from, outStart + thickness);
    inCursor.set(link.to, inStart + thickness);

    // 流量小的一侧在节点内居中
    const outOffset =
      source.outSum < source.inSum ? (source.inSum - source.outSum) * scale * 0.5 : 0;
    const inOffset =
      target.inSum < target.outSum ? (target.outSum - target.inSum) * scale * 0.5 : 0;

    const x1 = xOf.get(source.depth)! + NODE_W / 2;
    const x2 = xOf.get(target.depth)! - NODE_W / 2;
    const y1 = source.y + outOffset + outStart;
    const y2 = target.y + inOffset + inStart;

    const points = ribbonOutline(x1, y1, x2, y2, thickness);
    edges.push({ id: link.id, from: link.from, to: link.to, points, label: undefined });
  }

  return {
    nodes: layoutNodes,
    edges,
    groups: [],
    width: area.width,
    height: area.height,
  };
}

/** 缎带轮廓：上缘正向贝塞尔，下缘反向贝塞尔，首尾相成一条闭合路径。 */
function ribbonOutline(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
): { x: number; y: number }[] {
  const top: { x: number; y: number }[] = [];
  const bottom: { x: number; y: number }[] = [];
  const c1 = { x: x1 + (x2 - x1) * 0.5, y: y1 };
  const c2 = { x: x1 + (x2 - x1) * 0.5, y: y2 };

  for (let i = 0; i <= RIBBON_STEPS; i += 1) {
    const t = i / RIBBON_STEPS;
    const u = 1 - t;
    const x = u * u * u * x1 + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * x2;
    const y = u * u * u * y1 + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * y2;
    top.push({ x, y });
    bottom.push({ x, y: y + thickness });
  }
  return [...top, ...bottom.reverse()];
}
