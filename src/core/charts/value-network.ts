import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { edgeEnds, levelsFrom, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 价值网络图：按最短路径分层排布，节点大小看价值，连线粗细看流量。
 * 既是网络，也是价值流从哪来、往哪去。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const values = new Map(graph.nodes.map((node) => [node.id, node.value ?? 1]));
  const maxValue = Math.max(...values.values(), 1);
  const root = [...graph.nodes].sort((a, b) => (values.get(b.id) ?? 0) - (values.get(a.id) ?? 0))[0]!;
  const levels = levelsFrom(graph, root.id);

  const byLevel = new Map<number, string[]>();
  for (const node of graph.nodes) {
    const level = levels.get(node.id) ?? 0;
    if (!Number.isFinite(level)) continue;
    byLevel.set(level, [...(byLevel.get(level) ?? []), node.id]);
  }
  const depth = Math.max(...byLevel.keys()) + 1;

  const positions = new Map<string, { x: number; y: number; r: number }>();
  for (const [level, ids] of byLevel) {
    const x = ctx.area.x + 70 + (ctx.area.width - 140) * (level / Math.max(1, depth - 1));
    const step = ctx.area.height / Math.max(1, ids.length);
    ids.forEach((id, index) => {
      positions.set(id, {
        x,
        y: ctx.area.y + step * (index + 0.5),
        r: 11 + ((values.get(id) ?? 1) / maxValue) * 13,
      });
    });
  }

  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const ends = edgeEnds(from, to);
    const weight = edge.value ?? 1;
    parts.push(
      renderNetworkEdge(ends.from, ends.to, {
        color: DIAGRAM.connector,
        strokeWidth: Math.min(6, 1 + weight / 20),
        opacity: 0.42,
        curve: true,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
      }),
    );
  }

  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));
  for (const [id, position] of positions) {
    parts.push(
      renderNetworkDot(
        {
          x: position.x,
          y: position.y,
          r: position.r,
          label: labelOf.get(id) ?? id,
          color: ctx.color((levels.get(id) ?? 0) % 6),
          emphasized: id === root.id,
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

export const valueNetworkDefinition: ChartDefinition<'ValueNetwork'> = {
  type: 'ValueNetwork',
  name: '价值网络图',
  use: '价值流向、节点量级对比、层级关系',
  fields: 'graphData 的 nodes 为节点（value 为量级）、edges 为连线（value 为流量）',
  dataShape: 'graph',
  render,
};
