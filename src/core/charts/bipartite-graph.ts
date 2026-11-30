import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { bipartiteSides, renderNetworkDot, renderNetworkEdge } from './network-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 二部图：节点分成左右两列，只有跨列的连线。
 * 用户与商品、作者与论文、买方与卖方这类双边关系一眼看清。
 */
function render(ctx: ChartContext): string {
  const graph = ctx.data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const { theme, font } = ctx.options;
  const sides = bipartiteSides(graph);
  const labelOf = new Map(graph.nodes.map((node) => [node.id, node.label]));

  const gutter = Math.min(
    160,
    Math.max(
      ...graph.nodes.map((node) => ctx.metrics.width(node.label, FONT.archItem)),
      ) + SPACE.lg,
  );
  const leftX = ctx.area.x + gutter;
  const rightX = ctx.area.x + ctx.area.width - gutter;
  const columnHeight = ctx.area.height;

  const place = (ids: string[], x: number): Map<string, { x: number; y: number }> => {
    const map = new Map<string, { x: number; y: number }>();
    const step = columnHeight / Math.max(1, ids.length);
    ids.forEach((id, index) => {
      map.set(id, { x, y: ctx.area.y + step * (index + 0.5) });
    });
    return map;
  };

  const positions = new Map([
    ...place(sides.left, leftX),
    ...place(sides.right, rightX),
  ]);

  const parts: string[] = [ctx.title()];

  for (const edge of graph.edges) {
    const from = positions.get(edge.from);
    const to = positions.get(edge.to);
    if (!from || !to) continue;
    parts.push(
      renderNetworkEdge(from, to, {
        color: DIAGRAM.connector,
        strokeWidth: 1.3,
        opacity: 0.5,
        curve: true,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
      }),
    );
  }

  for (const [id, position] of positions) {
    const side = sides.left.includes(id) ? 0 : 1;
    parts.push(
      renderNetworkDot(
        { x: position.x, y: position.y, r: 12, label: labelOf.get(id) ?? id, color: ctx.color(side) },
        {
          font,
          ink: DIAGRAM.cardInk,
          fontSize: FONT.archItem,
          background: theme.backgroundColor,
          labelWidth: gutter - 10,
        },
      ),
    );
  }

  // 两侧各一个列标题
  parts.push(
    renderTextBlock({
      lines: ['左集'],
      x: ctx.area.x,
      y: ctx.area.y - 18,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'start',
      weight: 600,
    }),
    renderTextBlock({
      lines: ['右集'],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y - 18,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const bipartiteGraphDefinition: ChartDefinition<'BipartiteGraph'> = {
  type: 'BipartiteGraph',
  name: '二部图',
  use: '双边关系、用户与商品、供需两侧对照',
  fields: 'graphData 的 nodes 为节点、edges 为跨侧连线',
  dataShape: 'graph',
  render,
};
