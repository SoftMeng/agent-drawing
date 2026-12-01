import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderBand } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { linearGradientDef } from '../primitives/gradient.js';
import { layoutSankey } from '../layout/engines/sankey.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/**
 * 渐变流：缎带从源头色渐变到去向色。
 * 流向的起承转合，一眼看出能量从哪来、到哪去。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; value?: number }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;
  const layout = layoutSankey({
    nodes: nodes.map((node) => ({ id: node.id, label: node.label, value: node.value })),
    links: links.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, value: edge.value })),
    area: ctx.area,
    spacing: spacingFor(ctx.hints),
  });

  const colorOf = new Map(nodes.map((node, index) => [node.id, ctx.color(index)]));
  const defs: string[] = [];
  const parts: string[] = [];

  layout.edges.forEach((edge, index) => {
    const from = colorOf.get(edge.from) ?? ctx.color(0);
    const to = colorOf.get(edge.to) ?? ctx.color(1);
    const gradientId = `flow-gradient-${index}`;
    defs.push(linearGradientDef(gradientId, from, to));
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: `url(#${gradientId})`,
        stroke: theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.9,
      }),
    );
  });

  const maxX = Math.max(...layout.nodes.map((node) => node.box.x));
  for (const node of layout.nodes) {
    const color = colorOf.get(node.id) ?? ctx.color(0);
    parts.push(
      renderBand({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        radius: 3,
        fill: color,
        stroke: 'none',
      }),
    );
    const label = nodes.find((entry) => entry.id === node.id)?.label ?? '';
    const last = node.box.x >= maxX - 1;
    parts.push(
      renderTextBlock({
        lines: [truncateText(label, 140, FONT.archItem)],
        x: last ? node.box.x - 8 : node.box.x + node.box.width + 8,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: last ? 'end' : 'start',
        weight: 600,
        halo: theme.backgroundColor,
      }),
    );
  }

  return `${ctx.title()}<defs>${defs.join('')}</defs><g>${parts.join('')}</g>`;
}

export const gradientFlowDefinition: ChartDefinition<'GradientFlow'> = {
  type: 'GradientFlow',
  name: '渐变流',
  use: '流向可视化、能量传递、转化链路',
  fields: 'graphData 节点与关系，关系可带 value',
  dataShape: 'graph',
  render,
};
