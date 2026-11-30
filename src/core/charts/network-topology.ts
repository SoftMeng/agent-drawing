import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderPolyline } from '../primitives/connector.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import type { EngineNodeSpec } from '../layout/engines/types.js';
import { densityFactor } from '../layout/resolve.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 网络拓扑：节点是圆形端点，连线表达链路。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; description?: string }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const layout = layoutWithEngine({
    nodes: nodes.map((node) => {
      const size = Math.max(
        84,
        Math.min(150, measureText(node.label, FONT.archItem) + SPACE.xl * 2),
      );
      return { id: node.id, width: size, height: size, minWidth: 70, minHeight: 70 } satisfies EngineNodeSpec;
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: densityFactor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const body: string[] = [];
  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: theme.mutedColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        opacity: 0.7,
      }),
    );
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  layout.nodes.forEach((node, index) => {
    const source = byId.get(node.id);
    if (!source) return;
    body.push(
      renderNode({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: source.label,
        description: source.description,
        color: ctx.color(index % 6),
        shape: 'circle',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.archItem,
      }),
    );
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const networkTopologyDefinition: ChartDefinition<'NetworkTopology'> = {
  type: 'NetworkTopology',
  name: '网络拓扑',
  use: '系统拓扑、基础设施依赖、服务链路',
  fields: 'graphData 节点与链路',
  dataShape: 'graph',
  render,
};
