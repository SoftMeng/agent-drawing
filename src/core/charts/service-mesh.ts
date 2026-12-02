import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 服务网格：服务为节点、调用为边。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const layout = layoutWithEngine({
    nodes: nodes.map((node) => ({ id: node.id, width: 44, height: 44, minWidth: 44, minHeight: 44 })),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const parts: string[] = [];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    parts.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.4,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.8,
      }),
    );
  });

  layout.nodes.forEach((node, index) => {
    const source = nodes.find((candidate) => candidate.id === node.id);
    if (!source) return;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderDot({ cx: node.box.x + node.box.width / 2, cy: node.box.y + node.box.height / 2, r: 15, fill: color, opacity: 0.9 }),
      renderTextBlock({
        lines: [truncateText(source.label, 120, FONT.archItemMin)],
        x: node.box.x + node.box.width / 2,
        y: node.box.y + node.box.height + 16,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

export const serviceMeshDefinition: ChartDefinition<'ServiceMesh'> = {
  type: 'ServiceMesh',
  name: '服务网格图',
  use: '微服务依赖、调用拓扑、治理策略',
  fields: 'graphData 节点 label 为服务名；边 label 写调用协议',
  dataShape: 'graph',
  render,
};
