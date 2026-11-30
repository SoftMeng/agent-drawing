import type { FontPair, GraphData } from '../types.js';
import { renderDot } from '../primitives/mark.js';
import { renderBezier, renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';

/**
 * 网络图的共用件：度数、连通分量、二部染色、节点圆点与连线。
 * 力导向、二部、聚类、影响力等类型都从这里取统计量与画法。
 */

/** 每个节点的连接数。 */
export function degreeMap(graph: GraphData): Map<string, number> {
  const degrees = new Map<string, number>(graph.nodes.map((node) => [node.id, 0]));
  for (const edge of graph.edges) {
    degrees.set(edge.from, (degrees.get(edge.from) ?? 0) + 1);
    degrees.set(edge.to, (degrees.get(edge.to) ?? 0) + 1);
  }
  return degrees;
}

/** 邻接表。 */
function adjacency(graph: GraphData): Map<string, string[]> {
  const map = new Map<string, string[]>(graph.nodes.map((node) => [node.id, []]));
  for (const edge of graph.edges) {
    map.get(edge.from)?.push(edge.to);
    map.get(edge.to)?.push(edge.from);
  }
  return map;
}

/** 连通分量：同一个分量里的节点聚成一簇。 */
export function components(graph: GraphData): string[][] {
  const neighbors = adjacency(graph);
  const visited = new Set<string>();
  const groups: string[][] = [];

  for (const node of graph.nodes) {
    if (visited.has(node.id)) continue;
    const group: string[] = [];
    const queue = [node.id];
    visited.add(node.id);
    while (queue.length > 0) {
      const current = queue.shift()!;
      group.push(current);
      for (const next of neighbors.get(current) ?? []) {
        if (visited.has(next)) continue;
        visited.add(next);
        queue.push(next);
      }
    }
    groups.push(group);
  }
  return groups;
}

/**
 * 二部染色：把节点分成两侧，图不是二部图时按度数对半切。
 * 返回左、右两侧的节点 id。
 */
export function bipartiteSides(graph: GraphData): { left: string[]; right: string[] } {
  const neighbors = adjacency(graph);
  const color = new Map<string, 0 | 1>();
  let bipartite = true;

  for (const node of graph.nodes) {
    if (color.has(node.id)) continue;
    color.set(node.id, 0);
    const queue = [node.id];
    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentColor = color.get(current)!;
      for (const next of neighbors.get(current) ?? []) {
        if (!color.has(next)) {
          color.set(next, currentColor === 0 ? 1 : 0);
          queue.push(next);
        } else if (color.get(next) === currentColor) {
          bipartite = false;
        }
      }
    }
  }

  if (bipartite) {
    return {
      left: graph.nodes.filter((node) => color.get(node.id) === 0).map((node) => node.id),
      right: graph.nodes.filter((node) => color.get(node.id) === 1).map((node) => node.id),
    };
  }

  const degrees = degreeMap(graph);
  const sorted = [...graph.nodes].sort((a, b) => (degrees.get(b.id) ?? 0) - (degrees.get(a.id) ?? 0));
  const half = Math.ceil(sorted.length / 2);
  return { left: sorted.slice(0, half).map((node) => node.id), right: sorted.slice(half).map((node) => node.id) };
}

/** 从某个节点出发的层级（最短路径层数）：用于分层排版。 */
export function levelsFrom(graph: GraphData, rootId: string): Map<string, number> {
  const neighbors = adjacency(graph);
  const levels = new Map<string, number>([[rootId, 0]]);
  const queue = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    const level = levels.get(current)!;
    for (const next of neighbors.get(current) ?? []) {
      if (levels.has(next)) continue;
      levels.set(next, level + 1);
      queue.push(next);
    }
  }
  for (const node of graph.nodes) {
    if (!levels.has(node.id)) levels.set(node.id, Number.POSITIVE_INFINITY);
  }
  return levels;
}

/** 有半径的节点：连线端点裁到圆边上，避免线穿进圆点。 */
export function edgeEnds(
  from: { x: number; y: number; r: number },
  to: { x: number; y: number; r: number },
): { from: { x: number; y: number }; to: { x: number; y: number } } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  return {
    from: { x: from.x + ux * from.r, y: from.y + uy * from.r },
    to: { x: to.x - ux * to.r, y: to.y - uy * to.r },
  };
}

/** 节点圆点：底色圆点 + 下方标签。 */
export interface NetworkDot {
  x: number;
  y: number;
  r: number;
  label: string;
  color: string;
  emphasized?: boolean;
}

export interface NetworkDotStyle {
  font: FontPair;
  ink: string;
  fontSize: number;
  background: string;
  labelWidth: number;
}

export function renderNetworkDot(dot: NetworkDot, style: NetworkDotStyle): string {
  return [
    renderDot({
      cx: dot.x,
      cy: dot.y,
      r: dot.r,
      fill: dot.color,
      stroke: style.background,
      strokeWidth: dot.emphasized ? 2.4 : 1.4,
      opacity: dot.emphasized ? 1 : 0.9,
    }),
    renderTextBlock({
      lines: [truncateText(dot.label, style.labelWidth, style.fontSize)],
      x: dot.x,
      y: dot.y + dot.r + style.fontSize * 1.15,
      fontSize: style.fontSize,
      fontFamily: style.font.latin,
      fontFamilyCjk: style.font.cjk,
      fill: style.ink,
      anchor: 'middle',
      weight: 500,
    }),
  ].join('');
}

/** 连线：直线或 S 形曲线，端点由调用方给。 */
export function renderNetworkEdge(
  from: { x: number; y: number },
  to: { x: number; y: number },
  style: {
    color: string;
    strokeWidth?: number;
    opacity?: number;
    curve?: boolean;
    handDrawn?: boolean;
    seed?: number;
  },
): string {
  if (style.curve) {
    return renderBezier({
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
      color: style.color,
      strokeWidth: style.strokeWidth ?? 1.2,
      opacity: style.opacity ?? 0.5,
      handDrawn: style.handDrawn ?? false,
      seed: style.seed ?? 0,
    });
  }
  return renderLine({
    x1: from.x,
    y1: from.y,
    x2: to.x,
    y2: to.y,
    color: style.color,
    strokeWidth: style.strokeWidth ?? 1.2,
    opacity: style.opacity ?? 0.5,
    linecap: 'round',
  });
}
