import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { pickRankdir } from '../layout/direction.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import type { EngineNodeSpec } from '../layout/engines/types.js';

import { FONT, SPACE } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 状态机：状态与迁移条件，流转方向恒为从左到右。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; description?: string; type?: string }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const layout = layoutWithEngine({
    nodes: nodes.map((node) => {
      const width = Math.max(120, Math.min(220, ctx.metrics.width(node.label, FONT.nodeLabel) + SPACE.xxl * 2));
      return {
        id: node.id,
        width,
        height: 64,
        minWidth: 100,
        minHeight: 48,
      } satisfies EngineNodeSpec;
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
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
        opacity: 0.8,
      }),
    );
    if (!edge.label || !edge.labelPoint) continue;
    body.push(
      renderTextBlock({
        lines: [edge.label],
        x: edge.labelPoint.x,
        y: edge.labelPoint.y,
        fontSize: FONT.edgeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        halo: DIAGRAM.markHalo,
      }),
    );
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  layout.nodes.forEach((node, index) => {
    const source = byId.get(node.id);
    if (!source) return;
    const type = source.type ?? 'process';
    const shape = type === 'decision' ? 'diamond' : type === 'start' || type === 'end' ? 'pill' : 'rect';
    body.push(
      renderNode({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: source.label,
        description: source.description,
        color: type === 'start' || type === 'end' ? theme.primaryColor : ctx.color(index % 5),
        shape,
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
      }),
    );
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const stateMachineDefinition: ChartDefinition<'StateMachine'> = {
  type: 'StateMachine',
  name: '状态机',
  use: '状态流转、订单状态、设备生命周期',
  fields: 'graphData 节点类型 start/end/process/decision 与迁移条件',
  dataShape: 'graph',
  render,
};
