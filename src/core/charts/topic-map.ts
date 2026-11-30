import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { components, degreeMap, edgeEnds, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 主题地图：话题聚成气泡团，气泡大小按关联度。
 * 话题之间的亲疏与圈子的边界同时可见，比单纯的力导向更规整。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const degrees = degreeMap(graph);
  const maxDegree = Math.max(...degrees.values(), 1);
  const groups = components(graph);
  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));

  const parts: string[] = [ctx.title()];
  const positions = new Map<string, { x: number; y: number; r: number }>();

  // 每个话题团一个气泡：最大的话题在中心，其余绕成一圈
  groups.forEach((group, groupIndex) => {
    const sorted = [...group].sort(
      (a, b) => (degrees.get(b) ?? 0) - (degrees.get(a) ?? 0),
    );
    const hub = sorted[0]!;
    const others = sorted.slice(1);
    const hubRadius = 22 + ((degrees.get(hub) ?? 0) / maxDegree) * 26;
    const ringRadius = 54 + others.length * 9;
    const centerX = ctx.area.x + ctx.area.width * ((groupIndex + 0.5) / groups.length);
    const centerY = ctx.area.y + ctx.area.height / 2;

    positions.set(hub, { x: centerX, y: centerY, r: hubRadius });
    others.forEach((id, index) => {
      const angle = (index / Math.max(1, others.length)) * Math.PI * 2 - Math.PI / 2;
      positions.set(id, {
        x: centerX + Math.cos(angle) * ringRadius,
        y: centerY + Math.sin(angle) * ringRadius,
        r: 12 + ((degrees.get(id) ?? 0) / maxDegree) * 16,
      });
    });
  });

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const ends = edgeEnds(from, to);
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
      renderDot({
        cx: position.x,
        cy: position.y,
        r: position.r,
        fill: ctx.color(degree === maxDegree ? 0 : 2),
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
        opacity: 0.92,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [labelOf.get(node.id) ?? node.id],
        x: position.x,
        y: position.y + position.r + FONT.archItem * 1.15,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: degree === maxDegree ? 700 : 500,
      }),
    );
  }

  return parts.join('');
}

export const topicMapDefinition: ChartDefinition<'TopicMap'> = {
  type: 'TopicMap',
  name: '主题地图',
  use: '话题聚类、议题亲疏、关联强度',
  fields: 'graphData 的 nodes 为话题、edges 为关联',
  dataShape: 'graph',
  render,
};
