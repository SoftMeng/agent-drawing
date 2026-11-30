import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderPolyline } from '../primitives/connector.js';
import { FONT } from '../design/tokens.js';
import { layoutTree } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import type { DiagramItem } from '../types.js';

/** 节点在树中的深度：用于配色分层。 */
function depthOf(id: string, items: Map<string, DiagramItem>): number {
  let depth = 0;
  let current = items.get(id);
  while (current?.parentId && depth < 32) {
    depth += 1;
    current = items.get(current.parentId);
  }
  return depth;
}

/** 组织架构树：根在上，层级向下展开。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutTree({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const body: string[] = [];
  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: theme.primaryColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        marker: ctx.marker,
        opacity: isHandDrawn ? 0.85 : 0.8,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  for (const [index, node] of layout.nodes.entries()) {
    const item = byId.get(node.id);
    if (!item) continue;
    body.push(
      renderNode({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: item.description,
        color: ctx.color(depthOf(node.id, byId)),
        shape: 'rect',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const orgChartDefinition: ChartDefinition<'OrgChart'> = {
  type: 'OrgChart',
  name: '组织架构树',
  use: '组织结构、层级关系、职责划分',
  fields: 'items[].parentId',
  dataShape: 'items',
  render,
};
