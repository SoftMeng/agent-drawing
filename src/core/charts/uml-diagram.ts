import type { ChartContext } from './definition.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import { parseUmlNode, umlNodeSpec, renderUmlNode, renderUmlEdge, type UmlNode } from './uml-kit.js';
import { spacingFor } from '../layout/spacing.js';

/**
 * UML 族渲染管线：graphData 进，居中成图出。
 * 图表文件只提供族配置（方向、缺省构造型、虚线判定），几何与绘制都在 kit。
 */

export interface UmlGraphConfig {
  rankdir: 'LR' | 'TB';
  /** 无构造型节点的缺省种类：活动图 'activity'、用例图 'usecase' 等 */
  defaultKind?: string;
  /** 边的虚线判定（依赖 / 实现） */
  dashed?: (edge: { from: string; to: string; label?: string }) => boolean;
}

export function renderUmlGraph(ctx: ChartContext, config: UmlGraphConfig): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes: UmlNode[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label, description: item.description }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const parsed = nodes.map((node) => parseUmlNode(node, config.defaultKind));
  const layout = layoutWithEngine({
    nodes: parsed.map((p) => {
      // 尺寸下限 = 内容实际占位：盒子可以随内容定，文字不许被缩没
      const { width, height } = umlNodeSpec(p, ctx.metrics.width);
      return { id: p.id, width, height, minWidth: width, minHeight: height };
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: config.rankdir,
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(parsed.map((p) => [p.id, p]));
  const base = { font: options.font, handDrawn: options.isHandDrawn, seed: options.seed };

  const body: string[] = [];
  const boxById = new Map(layout.nodes.map((node) => [node.id, node.box]));
  layout.edges.forEach((edge, index) => {
    body.push(
      renderUmlEdge(
        {
          points: edge.points,
          label: edge.label,
          dashed: config.dashed?.({ from: edge.from, to: edge.to, label: edge.label }),
          from: boxById.get(edge.from),
          to: boxById.get(edge.to),
        },
        { ...base, seed: base.seed + index, measure: ctx.metrics.width },
      ),
    );
  });
  layout.nodes.forEach((node, index) => {
    const parsedNode = byId.get(node.id);
    if (!parsedNode) return;
    body.push(renderUmlNode(parsedNode, node.box, { ...base, color: ctx.color(index % 6) }));
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}
