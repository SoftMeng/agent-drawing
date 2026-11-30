import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderPolyline } from '../primitives/connector.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import type { EngineNodeSpec } from '../layout/engines/types.js';
import { densityFactor } from '../layout/resolve.js';
import { measureText } from '../text/metrics.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** ER 图：实体是带表头的卡片，关系连线落在卡片之间。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; description?: string }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font, isHandDrawn, seed } = options;

  const layout = layoutWithEngine({
    nodes: nodes.map((node) => {
      const attributes = (node.description ?? '').split('\n').filter(Boolean);
      const contentWidth = Math.max(
        measureText(node.label, FONT.nodeLabel),
        ...attributes.map((line) => measureText(line, FONT.archItem)),
      );
      const width = Math.max(150, Math.min(260, contentWidth + SPACE.xl * 2));
      const height = 52 + attributes.length * 24;
      return { id: node.id, width, height, minWidth: 120, minHeight: 48 } satisfies EngineNodeSpec;
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: 'LR',
    spacing: densityFactor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const body: string[] = [];
  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: theme.mutedColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        opacity: 0.75,
      }),
    );
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  layout.nodes.forEach((node, index) => {
    const source = byId.get(node.id);
    if (!source) return;
    const attributes = (source.description ?? '').split('\n').filter(Boolean);
    const color = ctx.color(index % 6);

    body.push(
      renderPanel({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        radius: 8,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
    );
    body.push(
      renderPanel({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: 36,
        radius: 8,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
    );
    body.push(
      renderTextBlock({
        lines: [source.label],
        x: node.box.x + node.box.width / 2,
        y: node.box.y + 25,
        fontSize: FONT.nodeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: '#ffffff',
        anchor: 'middle',
        weight: 700,
      }),
    );
    attributes.forEach((line, lineIndex) => {
      body.push(
        renderTextBlock({
          lines: [line],
          x: node.box.x + 14,
          y: node.box.y + 58 + lineIndex * 24,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
          opacity: 0.85,
        }),
      );
    });
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const erDiagramDefinition: ChartDefinition<'ErDiagram'> = {
  type: 'ErDiagram',
  name: 'ER 图',
  use: '数据模型、表结构关系、领域建模',
  fields: 'graphData 节点描述用换行分隔字段',
  dataShape: 'graph',
  render,
};
