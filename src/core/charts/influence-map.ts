import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { degreeMap, edgeEnds, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 影响力图：节点按连接数排成同心环，越靠中心影响力越大。
 * 比力导向更规整，适合「谁是核心、谁被依赖」这类问题。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const degrees = degreeMap(graph);
  const ranked = [...graph.nodes].sort(
    (a, b) => (degrees.get(b.id) ?? 0) - (degrees.get(a.id) ?? 0),
  );
  const maxDegree = Math.max(...degrees.values(), 1);

  const centerX = ctx.area.x + ctx.area.width / 2;
  const centerY = ctx.area.y + ctx.area.height / 2;
  const outerRadius = Math.min(ctx.area.width, ctx.area.height) / 2 - 70;
  const innerRadius = outerRadius * 0.42;
  const coreCount = Math.max(1, Math.ceil(ranked.length / 4));

  const positions = new Map<string, { x: number; y: number }>();
  ranked.forEach((node, index) => {
    const ring = index < coreCount ? innerRadius : outerRadius;
    const inRing = index < coreCount ? coreCount : ranked.length - coreCount;
    const order = index < coreCount ? index : index - coreCount;
    const angle = (order / Math.max(1, inRing)) * Math.PI * 2 - Math.PI / 2;
    positions.set(node.id, {
      x: centerX + Math.cos(angle) * ring,
      y: centerY + Math.sin(angle) * ring,
    });
  });

  const radiusOf = (id: string) => 11 + ((degrees.get(id) ?? 0) / maxDegree) * 12;
  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const ends = edgeEnds(
      { x: from.x, y: from.y, r: radiusOf(edge.from) },
      { x: to.x, y: to.y, r: radiusOf(edge.to) },
    );
    parts.push(
      renderNetworkEdge(ends.from, ends.to, {
        color: DIAGRAM.connector,
        strokeWidth: 1.2,
        opacity: 0.4,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
      }),
    );
  }

  for (const node of graph.nodes) {
    const position = positions.get(node.id);
    if (!position) continue;
    const degree = degrees.get(node.id) ?? 0;
    parts.push(
      renderNetworkDot(
        {
          x: position.x,
          y: position.y,
          r: radiusOf(node.id),
          label: node.label,
          color: ctx.color(Math.round((degree / maxDegree) * 4) % 6),
          emphasized: degree === maxDegree,
        },
        {
          font,
          ink: DIAGRAM.cardInk,
          fontSize: FONT.archItem,
          background: theme.backgroundColor,
          labelWidth: 110,
        },
      ),
    );
  }

  parts.push(
    renderTextBlock({
      lines: [`核心 ${coreCount} 个 · 最强连接 ${maxDegree}`],
      x: centerX,
      y: ctx.area.y + ctx.area.height + 24,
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

export const influenceMapDefinition: ChartDefinition<'InfluenceMap'> = {
  type: 'InfluenceMap',
  name: '影响力图',
  use: '核心节点识别、影响力排序、依赖中心性',
  fields: 'graphData 的 nodes 为节点、edges 为连线',
  dataShape: 'graph',
  render,
};
