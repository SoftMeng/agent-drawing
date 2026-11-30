import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { degreeMap, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 连接强度图：节点排成一圈，连线粗细就是关系强度。
 * 强弱对比一眼可见，适合合作、引荐、依赖这类「连线有分寸」的关系。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const degrees = degreeMap(graph);
  const maxWeight = Math.max(...graph.edges.map((edge) => edge.value ?? 1), 1);

  const centerX = ctx.area.x + ctx.area.width / 2;
  const centerY = ctx.area.y + ctx.area.height / 2;
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - 96;

  const positions = new Map<string, { x: number; y: number }>();
  graph.nodes.forEach((node, index) => {
    const angle = (index / graph.nodes.length) * Math.PI * 2 - Math.PI / 2;
    positions.set(node.id, {
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius,
    });
  });

  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const weight = edge.value ?? 1;
    parts.push(
      renderNetworkEdge(from, to, {
        color: theme.primaryColor,
        strokeWidth: Math.min(8, 1 + (weight / maxWeight) * 7),
        opacity: 0.42,
      }),
    );
  }

  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));
  for (const node of graph.nodes) {
    const position = positions.get(node.id);
    if (!position) continue;
    parts.push(
      renderNetworkDot(
        {
          x: position.x,
          y: position.y,
          r: 10,
          label: labelOf.get(node.id) ?? node.id,
          color: ctx.color(0),
          emphasized: (degrees.get(node.id) ?? 0) > 0,
        },
        {
          font,
          ink: DIAGRAM.cardInk,
          fontSize: FONT.archItem,
          background: theme.backgroundColor,
          labelWidth: 96,
        },
      ),
    );
  }

  parts.push(
    renderTextBlock({
      lines: [`连线粗细 = 关系强度（最强 ${maxWeight}）`],
      x: centerX,
      y: ctx.area.y + ctx.area.height + 26,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'middle',
      opacity: 0.66,
    }),
  );

  return parts.join('');
}

export const linkStrengthDefinition: ChartDefinition<'LinkStrength'> = {
  type: 'LinkStrength',
  name: '连接强度图',
  use: '关系强弱对比、合作与依赖强度',
  fields: 'graphData 的 nodes 为节点、edges 的 value 为连线强度',
  dataShape: 'graph',
  render,
};
