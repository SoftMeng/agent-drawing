import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface ChordNodeSpec {
  id: string;
  label: string;
}

export interface ChordLinkSpec {
  id: string;
  from: string;
  to: string;
  value?: number;
}

export interface ChordRequest {
  nodes: ChordNodeSpec[];
  links: ChordLinkSpec[];
  area: Rect;
  spacing: SpacingRoles;
}

/** 节点之间的角度留白（度）。 */
const GAP_DEG = 3;
/** 弧带厚度占半径的比例。 */
const BAND_RATIO = 0.16;
/** 缎带侧边采样点数。 */
const SIDE_STEPS = 12;

interface Segment {
  nodeIndex: number;
  /** 起始角（度） */
  start: number;
  /** 终止角（度） */
  end: number;
}

/**
 * 弦图：节点占一圈弧，两两之间的关系画成穿过圆心的缎带。
 * 弧长按节点总量分配，缎带角度按关系量分配。
 */
export function layoutChord(request: ChordRequest): EngineLayout {
  const { area, nodes, links } = request;
  if (nodes.length === 0) return { nodes: [], edges: [], groups: [], width: 0, height: 0 };

  const indexOf = new Map(nodes.map((node, index) => [node.id, index]));
  const matrix = nodes.map(() => nodes.map(() => 0));
  const totals = nodes.map(() => 0);

  for (const link of links) {
    const from = indexOf.get(link.from);
    const to = indexOf.get(link.to);
    if (from === undefined || to === undefined) continue;
    const value = typeof link.value === 'number' && Number.isFinite(link.value) ? Math.max(0, link.value) : 1;
    matrix[from]![to] = matrix[from]![to]! + value;
    if (from !== to) {
      totals[from] = totals[from]! + value;
      totals[to] = totals[to]! + value;
    } else {
      totals[from] = totals[from]! + value;
    }
  }

  const sum = totals.reduce((acc, value) => acc + value, 0);
  const cx = area.x + area.width / 2;
  const cy = area.y + area.height / 2;
  const radius = Math.max(40, Math.min(area.width, area.height) / 2 - 28);
  const band = radius * BAND_RATIO;

  // 弧段：按总量分配角度，节点之间留出缝隙
  const gap = nodes.length > 1 ? GAP_DEG : 0;
  const available = 360 - gap * nodes.length;
  const segments: Segment[] = [];
  let cursor = -90;
  nodes.forEach((_, index) => {
    const share = sum > 0 ? (totals[index]! / sum) * available : available / nodes.length;
    segments.push({ nodeIndex: index, start: cursor, end: cursor + share });
    cursor += share + gap;
  });

  // 每个节点弧内的关系分配
  const offsets = nodes.map(() => 0);
  const placed: { linkIndex: number; source: Segment; target: Segment }[] = [];
  links.forEach((link, linkIndex) => {
    const from = indexOf.get(link.from);
    const to = indexOf.get(link.to);
    if (from === undefined || to === undefined) return;
    const value = matrix[from]![to]!;
    if (value <= 0) return;
    const sourceSegment = segments[from]!;
    const targetSegment = segments[to]!;
    const sourceSpan = (sourceSegment.end - sourceSegment.start) * (value / Math.max(totals[from]!, value));
    const targetSpan = (targetSegment.end - targetSegment.start) * (value / Math.max(totals[to]!, value));
    placed.push({
      linkIndex,
      source: { nodeIndex: from, start: sourceSegment.start + offsets[from]!, end: sourceSegment.start + offsets[from]! + sourceSpan },
      target: { nodeIndex: to, start: targetSegment.start + offsets[to]!, end: targetSegment.start + offsets[to]! + targetSpan },
    });
    offsets[from] = offsets[from]! + sourceSpan;
    offsets[to] = offsets[to]! + targetSpan;
  });

  const pointAt = (angleDeg: number, r: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * r, y: cy + Math.sin(rad) * r };
  };

  const layoutNodes: EngineNode[] = nodes.map((node, index) => {
    const segment = segments[index]!;
    const mid = (segment.start + segment.end) / 2;
    const label = pointAt(mid, radius + 14);
    const box: Rect = {
      x: label.x - 60,
      y: label.y - 12,
      width: 120,
      height: 24,
    };
    return { id: node.id, box };
  });

  const edges: EngineEdge[] = placed.map(({ linkIndex, source, target }) => {
    const link = links[linkIndex]!;
    const points: { x: number; y: number }[] = [];

    // 源弧外沿
    for (let i = 0; i <= 12; i += 1) {
      const angle = source.start + ((source.end - source.start) * i) / 12;
      points.push(pointAt(angle, radius));
    }
    // 侧边：贝塞尔到目标弧
    const sideStart = pointAt(source.end, radius);
    const sideEnd = pointAt(target.start, radius);
    for (let i = 1; i <= SIDE_STEPS; i += 1) {
      const t = i / SIDE_STEPS;
      const u = 1 - t;
      const c1 = { x: sideStart.x * 0.5 + cx * 0.5, y: sideStart.y * 0.5 + cy * 0.5 };
      const c2 = { x: sideEnd.x * 0.5 + cx * 0.5, y: sideEnd.y * 0.5 + cy * 0.5 };
      points.push({
        x: u * u * sideStart.x + 2 * u * t * c1.x + t * t * sideEnd.x,
        y: u * u * sideStart.y + 2 * u * t * c1.y + t * t * sideEnd.y,
      });
    }
    // 目标弧外沿
    for (let i = 0; i <= 12; i += 1) {
      const angle = target.start + ((target.end - target.start) * i) / 12;
      points.push(pointAt(angle, radius));
    }
    // 回到源弧
    const backStart = pointAt(target.end, radius);
    const backEnd = pointAt(source.start, radius);
    for (let i = 1; i <= SIDE_STEPS; i += 1) {
      const t = i / SIDE_STEPS;
      const u = 1 - t;
      const c1 = { x: backStart.x * 0.5 + cx * 0.5, y: backStart.y * 0.5 + cy * 0.5 };
      const c2 = { x: backEnd.x * 0.5 + cx * 0.5, y: backEnd.y * 0.5 + cy * 0.5 };
      points.push({
        x: u * u * backStart.x + 2 * u * t * c1.x + t * t * backEnd.x,
        y: u * u * backStart.y + 2 * u * t * c1.y + t * t * backEnd.y,
      });
    }

    return { id: link.id, from: link.from, to: link.to, points };
  });

  // 弧带：内弧向外再回来，绘图层按点列闭合
  const arcs: EngineEdge[] = segments.map((segment, index) => {
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i <= 12; i += 1) {
      const angle = segment.start + ((segment.end - segment.start) * i) / 12;
      points.push(pointAt(angle, radius - band));
    }
    for (let i = 12; i >= 0; i -= 1) {
      const angle = segment.start + ((segment.end - segment.start) * i) / 12;
      points.push(pointAt(angle, radius));
    }
    return { id: `arc:${nodes[index]!.id}`, from: nodes[index]!.id, to: nodes[index]!.id, points };
  });
  return {
    nodes: layoutNodes,
    edges: [...arcs, ...edges],
    groups: [],
    width: area.width,
    height: area.height,
  };
}
