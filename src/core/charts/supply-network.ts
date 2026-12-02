import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 供应网络：节点为环节卡，边宽随流量。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label, description: item.description }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const maxFlow = Math.max(...edges.map((edge) => edge.value ?? 0), 1);
  const layout = layoutWithEngine({
    nodes: nodes.map((node) => {
      const labelWidth = ctx.metrics.width(node.label, FONT.nodeLabel) + SPACE.xl * 2;
      return {
        id: node.id,
        width: Math.max(120, Math.min(200, labelWidth)),
        height: 60,
        minWidth: 110,
        minHeight: 56,
      };
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const parts: string[] = [];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    const flow = graph?.edges[index]?.value ?? 0;
    parts.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.6 + (flow / maxFlow) * 5,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.85,
        sharp: true,
      }),
    );
    const label = edge.label ?? (flow > 0 ? `${flow}` : undefined);
    if (!label) return;
    const anchor = edge.labelPoint ?? edge.points[Math.floor(edge.points.length / 2)]!;
    parts.push(
      renderTextBlock({
        lines: [label],
        x: anchor.x,
        y: anchor.y - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.connectorInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  for (const [index, node] of layout.nodes.entries()) {
    const source = byId.get(node.id);
    if (!source) continue;
    parts.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: source.label,
        description: source.description,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: familyOf(ctx.color(index % 6)).accent,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

export const supplyNetworkDefinition: ChartDefinition<'SupplyNetwork'> = {
  type: 'SupplyNetwork',
  name: '供应网络图',
  use: '供应体系、物流路径、多级供应结构',
  fields: 'graphData 节点 label 为环节名、description 为说明，边 from/to 为流向、value 为流量、label 为标注',
  dataShape: 'graph',
  render,
};
