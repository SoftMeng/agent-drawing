import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode, renderFocusFrame } from '../primitives/node.js';
import { renderArrow, renderElbow } from '../primitives/connector.js';
import { renderBadge } from '../primitives/mark.js';
import { distributeRows, distributeWidths } from '../layout/distribute.js';
import { FONT, SPACE } from '../design/tokens.js';
import { widthWeight, heightFor, EMPHASIS_STROKE } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

const MIN_NODE_W = 210;
const MAX_NODE_W = 320;
const NODE_H = 140;
const GAP_X = 56;
const GAP_Y = 64;

interface Placed {
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
}

interface RowSpec {
  indices: number[];
  widths: number[];
  heights: number[];
  /** 行高取本行最高节点 */
  height: number;
}

function layout(ctx: ChartContext): Placed[] {
  const items = ctx.data.items;
  const { area } = ctx;
  const vertical = ctx.hints.direction === 'vertical';
  const spacing = spacingFor(ctx.hints);
  const gapX = GAP_X * spacing.node;
  const gapY = GAP_Y * spacing.layer;

  const maxCols = vertical ? 1 : Math.max(1, Math.floor((area.width + gapX) / (MIN_NODE_W + gapX)));
  const counts = distributeRows(items.length, maxCols);
  const baseNodeH = vertical
    ? Math.min(NODE_H, (area.height - (items.length - 1) * gapY) / items.length)
    : NODE_H;

  const rowSpecs: RowSpec[] = [];
  let cursor = 0;
  for (const count of counts) {
    const indices = items.slice(cursor, cursor + count).map((_, col) => cursor + col);
    const heights = indices.map((nodeIndex) => heightFor(ctx.hints, items[nodeIndex]!.id, baseNodeH));
    const weights = indices.map((nodeIndex) => widthWeight(ctx.hints, items[nodeIndex]!.id));
    const widths = distributeWidths(area.width, gapX, weights);
    const widest = Math.max(...widths);
    const scale = widest > MAX_NODE_W ? MAX_NODE_W / widest : 1;
    rowSpecs.push({
      indices,
      widths: widths.map((width) => width * scale),
      heights,
      height: Math.max(...heights),
    });
    cursor += count;
  }

  const totalHeight = rowSpecs.reduce((sum, spec) => sum + spec.height, 0) + (rowSpecs.length - 1) * gapY;
  let y = vertical ? area.y : Math.max(area.y, area.y + (area.height - totalHeight) / 2);

  const placed: Placed[] = [];
  for (const [row, spec] of rowSpecs.entries()) {
    const rowWidth = spec.widths.reduce((sum, value) => sum + value, 0) + (spec.indices.length - 1) * gapX;
    const rowStartX = area.x + (area.width - rowWidth) / 2;

    for (let col = 0; col < spec.indices.length; col++) {
      const nodeIndex = spec.indices[col]!;
      const visualCol = row % 2 === 0 ? col : spec.indices.length - 1 - col;
      const offset = spec.widths.slice(0, visualCol).reduce((sum, value) => sum + value + gapX, 0);
      const nodeHeight = spec.heights[col]!;
      placed.push({
        index: nodeIndex,
        x: rowStartX + offset,
        y: y + (spec.height - nodeHeight) / 2,
        width: spec.widths[col]!,
        height: nodeHeight,
        row,
      });
    }
    y += spec.height + gapY;
  }
  return placed;
}

function render(ctx: ChartContext): string {
  const items = ctx.data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = ctx.options;
  const placed = layout(ctx);
  const parts: string[] = [ctx.title()];

  for (let i = 0; i < placed.length - 1; i++) {
    const current = placed[i]!;
    const next = placed[i + 1]!;

    if (current.row === next.row) {
      const forward = next.x > current.x;
      parts.push(
        renderArrow({
          x1: forward ? current.x + current.width : current.x,
          y1: current.y + current.height / 2,
          x2: forward ? next.x : next.x + next.width,
          y2: next.y + next.height / 2,
          color: theme.primaryColor,
          strokeWidth: theme.strokeWidth,
          handDrawn: isHandDrawn,
          seed: seed + i,
          marker: ctx.marker,
        }),
      );
    } else {
      parts.push(
        renderElbow({
          x1: current.x + current.width / 2,
          y1: current.y + current.height,
          x2: next.x + next.width / 2,
          y2: next.y,
          midY: current.y + current.height + (next.y - current.y - current.height) / 2,
          color: theme.primaryColor,
          strokeWidth: theme.strokeWidth,
          marker: ctx.marker,
        }),
      );
    }
  }

  for (const node of placed) {
    const item = items[node.index]!;
    const emphasized = ctx.emphasized(item.id);
    const fill = ctx.color(node.index);

    if (emphasized) {
      parts.push(
        renderFocusFrame({
          x: node.x,
          y: node.y,
          width: node.width,
          height: node.height,
          shape: 'rect',
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + node.index,
        }),
      );
    }

    parts.push(
      renderNode({
        x: node.x,
        y: node.y,
        width: node.width,
        height: node.height,
        label: item.label,
        description: item.description,
        color: fill,
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + node.index,
        fontSize: FONT.nodeLabelLarge,
        strokeScale: emphasized ? EMPHASIS_STROKE : 1,
      }),
    );

    parts.push(
      renderBadge({
        x: node.x - SPACE.md,
        y: node.y - SPACE.md,
        value: node.index + 1,
        size: 18,
        fill: theme.primaryColor,
        textColor: DIAGRAM.markInk,
        ringColor: theme.backgroundColor,
        fontFamily: font.latin,
      }),
    );
  }

  return parts.join('');
}

export const processDefinition: ChartDefinition<'Process'> = {
  type: 'Process',
  name: '流程图',
  use: '有先后顺序的步骤、流程、阶段',
  fields: 'items 按流程顺序排列',
  dataShape: 'items',
  render,
};
