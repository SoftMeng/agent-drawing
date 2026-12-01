import type { EngineEdge, EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface ArcNodeSpec {
  id: string;
  label: string;
}

export interface ArcEdgeSpec {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface ArcRequest {
  nodes: ArcNodeSpec[];
  edges: ArcEdgeSpec[];
  area: Rect;
  spacing: SpacingRoles;
}

/** 弧线采样点数。 */
const ARC_STEPS = 18;
/** 节点标签的高度。 */
const LABEL_H = 26;
/** 轴线在内容区的相对位置：上方留给弧线，下方留给标签与回指弧。 */
const AXIS_RATIO = 0.66;

/**
 * 弧图：节点排在一条横轴上，关系画成半圆弧。
 * 正向关系弧线朝上，回指关系朝下，一眼分清方向。
 */
export function layoutArc(request: ArcRequest): EngineLayout {
  const { area, nodes } = request;
  const count = Math.max(1, nodes.length);
  const step = count > 1 ? area.width / (count - 1) : 0;
  const axisY = area.y + area.height * AXIS_RATIO;

  const xOf = new Map(nodes.map((node, index) => [node.id, area.x + index * step]));

  const layoutNodes: EngineNode[] = nodes.map((node, index) => ({
    id: node.id,
    box: {
      x: area.x + index * step - 46,
      y: axisY - LABEL_H / 2,
      width: 92,
      height: LABEL_H,
    },
  }));

  const upRoom = axisY - area.y - 10;
  const downRoom = area.y + area.height - axisY - LABEL_H - 10;

  const edges: EngineEdge[] = request.edges.flatMap((edge) => {
    const x1 = xOf.get(edge.from);
    const x2 = xOf.get(edge.to);
    if (x1 === undefined || x2 === undefined || x1 === x2) return [];
    const radius = Math.abs(x2 - x1) / 2;
    const top = x2 > x1;
    const bulge = Math.max(12, Math.min(radius, top ? upRoom : downRoom));
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i <= ARC_STEPS; i += 1) {
      const t = i / ARC_STEPS;
      const x = x1 + (x2 - x1) * t;
      const y = axisY - bulge * Math.sin(Math.PI * t) * (top ? 1 : -1);
      points.push({ x, y });
    }
    return [{ id: edge.id, from: edge.from, to: edge.to, points, label: edge.label }];
  });

  return {
    nodes: layoutNodes,
    edges,
    groups: [],
    width: area.width,
    height: area.height,
  };
}
