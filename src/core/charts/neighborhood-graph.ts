import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 邻域图：一个焦点节点在中心，它的邻居环绕成圈。
 * 回答「围绕这个人 / 这个模块，都有哪些关系」这类问题最直接。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));
  const neighbors = new Map<string, string[]>();
  for (const edge of graph.edges) {
    neighbors.set(edge.from, [...(neighbors.get(edge.from) ?? []), edge.to]);
    neighbors.set(edge.to, [...(neighbors.get(edge.to) ?? []), edge.from]);
  }

  // 焦点：连接最多的节点；没有连线时取第一个
  const focus =
    graph.nodes.find((node) => (neighbors.get(node.id)?.length ?? 0) ===
      Math.max(...graph.nodes.map((item) => neighbors.get(item.id)?.length ?? 0))) ??
    graph.nodes[0]!;
  const ring = [...new Set(neighbors.get(focus.id) ?? [])].filter((id) => id !== focus.id);
  const others = graph.nodes.filter((node) => node.id !== focus.id && !ring.includes(node.id));

  const centerX = ctx.area.x + ctx.area.width / 2;
  const centerY = ctx.area.y + ctx.area.height / 2;
  const innerRadius = Math.min(ctx.area.width, ctx.area.height) * 0.22;
  const outerRadius = Math.min(ctx.area.width, ctx.area.height) * 0.42;

  const positions = new Map<string, { x: number; y: number }>();
  positions.set(focus.id, { x: centerX, y: centerY });
  ring.forEach((id, index) => {
    const angle = (index / Math.max(1, ring.length)) * Math.PI * 2 - Math.PI / 2;
    positions.set(id, {
      x: centerX + Math.cos(angle) * innerRadius,
      y: centerY + Math.sin(angle) * innerRadius,
    });
  });
  others.forEach((node, index) => {
    const angle = (index / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
    positions.set(node.id, {
      x: centerX + Math.cos(angle) * outerRadius,
      y: centerY + Math.sin(angle) * outerRadius,
    });
  });

  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const nearFocus = edge.from === focus.id || edge.to === focus.id;
    parts.push(
      renderNetworkEdge(from, to, {
        color: nearFocus ? ctx.color(0) : DIAGRAM.connector,
        strokeWidth: nearFocus ? 2.2 : 1.1,
        opacity: nearFocus ? 0.7 : 0.3,
        curve: !nearFocus,
      }),
    );
  }

  for (const node of graph.nodes) {
    const position = positions.get(node.id);
    if (!position) continue;
    const isFocus = node.id === focus.id;
    parts.push(
      renderDot({
        cx: position.x,
        cy: position.y,
        r: isFocus ? 16 : 10,
        fill: isFocus ? ctx.color(0) : ctx.color(2),
        stroke: theme.backgroundColor,
        strokeWidth: 1.6,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [labelOf.get(node.id) ?? node.id],
        x: position.x,
        y: position.y + (isFocus ? 34 : 26),
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: isFocus ? DIAGRAM.zoneInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: isFocus ? 700 : 500,
      }),
    );
  }

  return parts.join('');
}

export const neighborhoodGraphDefinition: ChartDefinition<'NeighborhoodGraph'> = {
  type: 'NeighborhoodGraph',
  name: '邻域图',
  use: '焦点节点周边关系、影响范围、上下游',
  fields: 'graphData 的 nodes 为节点、edges 为连线',
  dataShape: 'graph',
  render,
};
