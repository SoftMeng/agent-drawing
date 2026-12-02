import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode, renderFocusFrame } from '../primitives/node.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderBand } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { semanticColor } from '../theme/semantic.js';
import { FONT, RADIUS, SPACE, clamp } from '../design/tokens.js';
import { pickRankdir } from '../layout/direction.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import type { EngineNodeSpec } from '../layout/engines/types.js';
import { widthFor, heightFor, EMPHASIS_STROKE } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

const MIN_NODE_W = 168;
const MAX_NODE_W = 280;
const NODE_H = 68;
const NODE_H_WITH_DESC = 92;
const EDGE_LABEL_H = 26;

interface NodeSpec {
  id: string;
  label: string;
  description?: string;
  type?: string;
}

function nodeSize(ctx: ChartContext, node: NodeSpec): Omit<EngineNodeSpec, 'id'> {
  const labelWidth = ctx.metrics.width(node.label, FONT.nodeLabel);
  const descWidth = node.description ? ctx.metrics.width(node.description, FONT.nodeDesc) : 0;
  const contentWidth = Math.max(labelWidth, descWidth);
  const decision = node.type === 'decision';

  // 自然尺寸：文字占位加呼吸，布局引擎收缩时以此为下限
  const naturalWidth = decision ? contentWidth / 0.62 + SPACE.xl : contentWidth + SPACE.xl * 2;
  const naturalHeight = node.description ? NODE_H_WITH_DESC : NODE_H;

  const preferredWidth = decision
    ? clamp(naturalWidth, MIN_NODE_W, MAX_NODE_W)
    : clamp(contentWidth + SPACE.xxl * 2, MIN_NODE_W, MAX_NODE_W);
  const preferredHeight = decision ? Math.min(naturalHeight * 1.15, 116) : naturalHeight;

  const width = widthFor(ctx.hints, node.id, preferredWidth, { min: 140, max: MAX_NODE_W * 1.15 });
  const height = heightFor(ctx.hints, node.id, preferredHeight);

  return {
    width,
    height,
    minWidth: Math.min(naturalWidth, width),
    minHeight: Math.min(naturalHeight, height),
  };
}

/** 通用关系图：布局引擎出几何，primitives 出画面。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const graphData = data.graphData;
  const nodes: NodeSpec[] = graphData?.nodes?.length
    ? graphData.nodes.map((node) => ({ id: node.id, label: node.label, description: node.description, type: node.type }))
    : data.items.map((item) => ({ id: item.id, label: item.label, description: item.description }));

  if (nodes.length === 0) return '';

  const edges: { from: string; to: string; label?: string }[] = graphData?.edges?.length
    ? graphData.edges.map((edge) => ({ from: edge.from, to: edge.to, label: edge.label }))
    : data.items.slice(0, -1).map((item, index) => ({ from: item.id, to: data.items[index + 1]!.id, label: undefined }));

  const layout = layoutWithEngine({
    nodes: nodes.map((node) => ({ id: node.id, ...nodeSize(ctx, node) })),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    groups: [],
    rankdir: pickRankdir(hints.direction, ctx.area),
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const parts: string[] = [ctx.title()];
  const body: string[] = [];

  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: theme.primaryColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        marker: ctx.marker,
        opacity: isHandDrawn ? 0.85 : 1,
      }),
    );

    if (!edge.label) continue;
    const anchor = edge.labelPoint ?? edge.points[Math.floor(edge.points.length / 2)]!;
    const labelWidth = ctx.metrics.width(edge.label, FONT.edgeLabel) + SPACE.lg;
    body.push(
      renderBand({
        x: anchor.x - labelWidth / 2,
        y: anchor.y - EDGE_LABEL_H / 2,
        width: labelWidth,
        height: EDGE_LABEL_H,
        radius: RADIUS.panel,
        fill: DIAGRAM.edgeHighlight,
        stroke: theme.primaryColor,
        strokeWidth: 1,
      }),
    );
    body.push(
      renderTextBlock({
        lines: [edge.label],
        x: anchor.x,
        y: anchor.y + FONT.edgeLabel * 0.36,
        fontSize: FONT.edgeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        weight: 600,
      }),
    );
  }

  const boxes = new Map(layout.nodes.map((node) => [node.id, node.box]));

  for (const [index, node] of nodes.entries()) {
    const box = boxes.get(node.id);
    if (!box) continue;
    const shape = node.type === 'decision' ? 'diamond' : node.type === 'start' || node.type === 'end' ? 'pill' : 'rect';
    const emphasized = ctx.emphasized(node.id);

    if (emphasized) {
      body.push(
        renderFocusFrame({
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          shape,
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + index,
        }),
      );
    }

    body.push(
      renderNode({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        label: node.label,
        description: node.description,
        color: semanticColor(node.type, ctx.color(index)),
        shape,
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
        strokeScale: emphasized ? EMPHASIS_STROKE : 1,
      }),
    );
  }

  return `${parts[0]}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const universalDefinition: ChartDefinition<'Universal'> = {
  type: 'Universal',
  name: '通用关系图',
  use: '含分支、判断、回路、多角色的流程或关系',
  fields: 'graphData.nodes 与 graphData.edges',
  dataShape: 'graph',
  render,
};
