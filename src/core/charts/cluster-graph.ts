import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { components, edgeEnds, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 聚类关系图：按连通分量把节点分进若干簇，每簇一个面板。
 * 面板宽度按节点数分配，簇内节点沿圆周排布，簇间连线保留。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const groups = components(graph);
  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));
  const total = graph.nodes.length;

  const parts: string[] = [ctx.title()];
  const positions = new Map<string, { x: number; y: number }>();
  const gap = 16;
  const usableWidth = ctx.area.width - gap * (groups.length - 1);
  let cursorX = ctx.area.x;

  groups.forEach((group, groupIndex) => {
    const width = Math.max(120, (usableWidth * group.length) / total);
    const centerX = cursorX + width / 2;
    const centerY = ctx.area.y + ctx.area.height / 2;
    const radius = Math.min(width, ctx.area.height) / 2 - 54;

    parts.push(
      renderPanel({
        x: cursorX,
        y: ctx.area.y,
        width,
        height: ctx.area.height,
        radius: 14,
        fill: DIAGRAM.groupFill,
        stroke: DIAGRAM.groupStroke,
        strokeWidth: 1,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + groupIndex,
      }),
    );

    group.forEach((id, index) => {
      const angle = (index / Math.max(1, group.length)) * Math.PI * 2 - Math.PI / 2;
      const position = {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      };
      positions.set(id, position);
    });

    parts.push(
      renderTextBlock({
        lines: [`簇 ${groupIndex + 1} · ${group.length}`],
        x: centerX,
        y: ctx.area.y + 22,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        weight: 600,
      }),
    );

    cursorX += width + gap;
  });

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    const ends = edgeEnds({ x: from.x, y: from.y, r: 11 }, { x: to.x, y: to.y, r: 11 });
    parts.push(
      renderNetworkEdge(ends.from, ends.to, {
        color: DIAGRAM.connector,
        strokeWidth: 1.2,
        opacity: 0.45,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
      }),
    );
  }

  for (const [id, position] of positions) {
    parts.push(
      renderNetworkDot(
        { x: position.x, y: position.y, r: 11, label: labelOf.get(id) ?? id, color: ctx.color(0) },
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

  return parts.join('');
}

export const clusterGraphDefinition: ChartDefinition<'ClusterGraph'> = {
  type: 'ClusterGraph',
  name: '聚类关系图',
  use: '社群划分、模块隔离、关系簇对照',
  fields: 'graphData 的 nodes 为节点、edges 为连线',
  dataShape: 'graph',
  render,
};
