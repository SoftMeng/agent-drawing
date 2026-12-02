import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutSequence } from '../layout/engines/sequence.js';
import { renderLine, renderPolyline } from '../primitives/connector.js';
import { renderCard } from '../primitives/card.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 时序图：参与者在顶部排开，消息自上而下依次发出。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const participants = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const messages = graph?.edges ?? [];
  if (participants.length === 0) return '';

  const layout = layoutSequence({
    participants: participants.map((node) => ({ id: node.id, label: node.label })),
    messages: messages.map((edge, index) => ({
      id: `m${index}`,
      from: edge.from,
      to: edge.to,
      label: edge.label,
    })),
    area: ctx.area,
  });

  const colorOf = new Map(participants.map((node, index) => [node.id, ctx.color(index)]));
  const parts: string[] = [];

  for (const [index, edge] of layout.edges.entries()) {
    const lifeline = edge.from === edge.to;
    if (lifeline) {
      parts.push(
        renderLine({
          x1: edge.points[0]!.x,
          y1: edge.points[0]!.y,
          x2: edge.points[1]!.x,
          y2: edge.points[1]!.y,
          color: DIAGRAM.connector,
          strokeWidth: 1.2,
          opacity: 0.55,
        }),
      );
      continue;
    }
    parts.push(
      renderPolyline(edge.points, {
        color: colorOf.get(edge.from) ?? ctx.color(0),
        strokeWidth: options.theme.strokeWidth,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        marker: ctx.marker,
      }),
    );
    if (!edge.label || !edge.labelPoint) continue;
    parts.push(
      renderTextBlock({
        lines: [truncateText(edge.label, 220, FONT.archItem)],
        x: edge.labelPoint.x,
        y: edge.labelPoint.y,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 500,
        halo: DIAGRAM.markHalo,
      }),
    );
  }

  layout.nodes.forEach((node, index) => {
    const label = participants.find((entry) => entry.id === node.id)?.label ?? '';
    const color = colorOf.get(node.id) ?? ctx.color(0);
    parts.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: color,
        ink: DIAGRAM.cardInk,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        padding: 10,
        radius: 8,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const sequenceDiagramDefinition: ChartDefinition<'SequenceDiagram'> = {
  type: 'SequenceDiagram',
  name: '时序图',
  use: '交互流程、协议时序、调用顺序',
  fields: 'graphData 参与者与消息',
  dataShape: 'graph',
  render,
};
