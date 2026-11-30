import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutForce } from '../layout/engines/force.js';
import { densityFactor } from '../layout/resolve.js';
import { degreeMap, edgeEnds, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 力导向图：斥力把节点推开，连力把相连的节点拉近。
 * 节点大小按连接数，配色按社区，适合看关系结构与核心节点。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const degrees = degreeMap(graph);
  const maxDegree = Math.max(...degrees.values(), 1);

  const layout = layoutForce({
    nodes: graph.nodes.map((node) => ({ id: node.id, width: 108, height: 36 })),
    edges: graph.edges.map((edge, index) => ({
      id: `e${index}`,
      from: edge.from,
      to: edge.to,
      label: edge.label,
    })),
    groups: [],
    rankdir: 'LR',
    spacing: densityFactor(ctx.hints),
    area: ctx.area,
  });

  const byId = new Map(layout.nodes.map((node) => [node.id, node]));
  const radiusOf = (id: string) => {
    const degree = degrees.get(id) ?? 0;
    return 13 + (degree / maxDegree) * 13;
  };

  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = byId.get(edge.from);
    const to = byId.get(edge.to);
    if (!from || !to) continue;
    const ends = edgeEnds(
      { x: from.box.x + from.box.width / 2, y: from.box.y + from.box.height / 2, r: radiusOf(edge.from) },
      { x: to.box.x + to.box.width / 2, y: to.box.y + to.box.height / 2, r: radiusOf(edge.to) },
    );
    parts.push(
      renderNetworkEdge(ends.from, ends.to, {
        color: DIAGRAM.connector,
        strokeWidth: 1.2,
        opacity: 0.42,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
      }),
    );
  }

  for (const node of graph.nodes) {
    const box = byId.get(node.id);
    if (!box) continue;
    const degree = degrees.get(node.id) ?? 0;
    parts.push(
      renderNetworkDot(
        {
          x: box.box.x + box.box.width / 2,
          y: box.box.y + box.box.height / 2,
          r: radiusOf(node.id),
          label: node.label,
          color: ctx.color(Math.round((degree / maxDegree) * 4) % 6),
          emphasized: degree === maxDegree,
        },
        {
          font,
          ink: DIAGRAM.cardInk,
          fontSize: FONT.archItem,
          background: theme.backgroundColor,
          labelWidth: 110,
        },
      ),
    );
  }

  return parts.join('');
}

export const forceGraphDefinition: ChartDefinition<'ForceGraph'> = {
  type: 'ForceGraph',
  name: '力导向图',
  use: '关系网络结构、核心节点与社群分布',
  fields: 'graphData 的 nodes 为节点、edges 为连线',
  dataShape: 'graph',
  render,
};
