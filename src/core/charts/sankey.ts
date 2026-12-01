import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutSankey } from '../layout/engines/sankey.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderBand } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 桑基图：流量在节点之间流动，缎带宽度即流量大小。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; value?: number }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const layout = layoutSankey({
    nodes: nodes.map((node) => ({ id: node.id, label: node.label, value: node.value })),
    links: links.map((edge, index) => ({
      id: `e${index}`,
      from: edge.from,
      to: edge.to,
      value: edge.value,
    })),
    area: ctx.area,
    spacing: spacingFor(ctx.hints),
  });

  const colorOf = new Map(nodes.map((node, index) => [node.id, ctx.color(index)]));
  const parts: string[] = [];

  for (const edge of layout.edges) {
    const color = colorOf.get(edge.from) ?? ctx.color(0);
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: tint(color, 0.72),
        stroke: options.theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.85,
      }),
    );
  }

  const maxX = Math.max(...layout.nodes.map((node) => node.box.x));
  for (const [index, node] of layout.nodes.entries()) {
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
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: last ? 'end' : 'start',
        weight: 600,
        halo: options.theme.backgroundColor,
      }),
    );
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const sankeyDefinition: ChartDefinition<'Sankey'> = {
  type: 'Sankey',
  name: '桑基图',
  use: '流量去向、能量分配、转化路径',
  fields: 'graphData 节点带 value，关系可带 value',
  dataShape: 'graph',
  render,
};
