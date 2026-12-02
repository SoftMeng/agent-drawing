import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutForce } from '../layout/engines/force.js';
import { components, degreeMap, edgeEnds, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 社区发现图：连通分量即社区，力导向铺开，色块区分社区。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const communities = components(graph);
  const communityOf = new Map<string, number>();
  communities.forEach((members, index) => {
    for (const member of members) communityOf.set(member, index);
  });
  const degrees = degreeMap(graph);
  const maxDegree = Math.max(...degrees.values(), 1);

  const layout = layoutForce({
    nodes: graph.nodes.map((node) => ({ id: node.id, width: 96, height: 32 })),
    edges: graph.edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const byId = new Map(layout.nodes.map((node) => [node.id, node]));
  const radiusOf = (id: string) => 12 + ((degrees.get(id) ?? 0) / maxDegree) * 12;
  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));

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
      renderNetworkEdge(ends.from, ends.to, { color: DIAGRAM.connector, strokeWidth: 1.4, opacity: 0.55 }),
    );
  }
  for (const node of layout.nodes) {
    parts.push(
      renderNetworkDot(
        {
          x: node.box.x + node.box.width / 2,
          y: node.box.y + node.box.height / 2,
          r: radiusOf(node.id),
          label: labelOf.get(node.id) ?? node.id,
          color: familyOf(ctx.color((communityOf.get(node.id) ?? 0) % 6)).accent,
        },
        {
          font: options.font,
          ink: DIAGRAM.cardInk,
          fontSize: FONT.archItemMin,
          background: DIAGRAM.cardFill,
          labelWidth: 96,
        },
      ),
    );
  }

  communities.slice(0, 6).forEach((members, index) => {
    const x = ctx.area.x + index * 108;
    parts.push(
      renderDot({ cx: x + 5, cy: ctx.area.y + 10, r: 5, fill: familyOf(ctx.color(index % 6)).accent }),
      renderTextBlock({
        lines: [`社区 ${index + 1} · ${members.length} 人`],
        x: x + 16,
        y: ctx.area.y + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const communityGraphDefinition: ChartDefinition<'CommunityGraph'> = {
  type: 'CommunityGraph',
  name: '社区发现图',
  use: '社群结构识别、圈子划分、关键群体定位',
  fields: 'graphData 节点 label 为成员名，边为关系；连通分量即社区',
  dataShape: 'graph',
  render,
};
