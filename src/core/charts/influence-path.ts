import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderSurface } from '../primitives/surface.js';
import { shapePath } from '../shape/paths.js';
import { renderTextBlock } from '../text/render.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 影响路径：链路按权重铺开，权重达到中位数的边用主题色强调。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const values = graph.edges.map((edge) => edge.value ?? 0);
  const sorted = [...values].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;

  const layout = layoutWithEngine({
    nodes: graph.nodes.map((node) => ({
      id: node.id,
      width: Math.max(110, Math.min(190, ctx.metrics.width(node.label, FONT.archItem) + SPACE.xl * 2)),
      height: 54,
      minWidth: 100,
      minHeight: 50,
    })),
    edges: graph.edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  const accent = familyOf(ctx.color(2)).accent;
  const parts: string[] = [];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    const strong = (graph.edges[index]?.value ?? 0) >= median;
    parts.push(
      renderPolyline(edge.points, {
        color: strong ? accent : DIAGRAM.connector,
        strokeWidth: strong ? 2.6 : 1.4,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: strong ? 1 : 0.6,
        sharp: true,
      }),
    );
    const label = edge.label ?? (graph.edges[index]?.value ? `${graph.edges[index]!.value}` : undefined);
    if (!label) return;
    const anchor = edge.labelPoint ?? edge.points[Math.floor(edge.points.length / 2)]!;
    parts.push(
      renderTextBlock({
        lines: [label],
        x: anchor.x,
        y: anchor.y - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: strong ? accent : DIAGRAM.connectorInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  for (const [index, node] of layout.nodes.entries()) {
    const source = byId.get(node.id);
    if (!source) continue;
    parts.push(
      renderSurface({
        path: shapePath('rect', node.box.width, node.box.height, options.seed + index, options.isHandDrawn, 10),
        x: node.box.x,
        y: node.box.y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [source.label],
        x: node.box.x + node.box.width / 2,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

export const influencePathDefinition: ChartDefinition<'InfluencePath'> = {
  type: 'InfluencePath',
  name: '影响路径图',
  use: '传播链路分析、关键转化路径、渠道影响评估',
  fields: 'graphData 节点 label 为环节，边 from/to 为流向、value 为权重、label 为标注；权重达中位数的边重点强调',
  dataShape: 'graph',
  render,
};
