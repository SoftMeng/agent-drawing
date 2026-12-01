import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutArc } from '../layout/engines/arc.js';
import { renderPolyline, renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 弧图：节点排在横轴上，关系画成半圆弧。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const layout = layoutArc({
    nodes: nodes.map((node) => ({ id: node.id, label: node.label })),
    edges: edges.map((edge, index) => ({
      id: `e${index}`,
      from: edge.from,
      to: edge.to,
      label: edge.label,
    })),
    area: ctx.area,
    spacing: spacingFor(ctx.hints),
  });

  const colorOf = new Map(nodes.map((node, index) => [node.id, ctx.color(index)]));
  const parts: string[] = [];

  for (const [index, edge] of layout.edges.entries()) {
    parts.push(
      renderPolyline(edge.points, {
        color: colorOf.get(edge.from) ?? ctx.color(0),
        strokeWidth: options.theme.strokeWidth,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.62,
      }),
    );
  }

  const axisY = layout.nodes[0]!.box.y + layout.nodes[0]!.box.height / 2;
  parts.push(
    renderLine({
      x1: ctx.area.x,
      y1: axisY,
      x2: ctx.area.x + ctx.area.width,
      y2: axisY,
      color: DIAGRAM.connector,
      strokeWidth: 1,
      opacity: 0.5,
    }),
  );

  for (const node of layout.nodes) {
    const label = nodes.find((entry) => entry.id === node.id)?.label ?? '';
    parts.push(
      renderTextBlock({
        lines: [truncateText(label, node.box.width, FONT.archItem)],
        x: node.box.x + node.box.width / 2,
        y: axisY + 22,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const arcDiagramDefinition: ChartDefinition<'ArcDiagram'> = {
  type: 'ArcDiagram',
  name: '弧图',
  use: '两两关系、相似度、引用与依赖',
  fields: 'graphData 节点与关系',
  dataShape: 'graph',
  render,
};
