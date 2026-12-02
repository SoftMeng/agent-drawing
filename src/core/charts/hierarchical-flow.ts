import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

interface Node {
  id: string;
  label: string;
  parentId?: string;
  value?: number;
}

const CHIP_HEIGHT = 30;
const CHIP_GAP = 16;
const COLUMN_INSET = 18;

/**
 * 层级流向图：上一层怎么把量分给下一层，缎带宽度就是流量。
 * 层级 + 流量合成一张图：既看结构，也看分配。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const byId = new Map(items.map((item) => [item.id, item]));
  const childrenOf = (id: string) => items.filter((item) => item.parentId === id);
  const valueOf = (node: Node, seen = new Set<string>()): number => {
    if (seen.has(node.id)) return 0;
    seen.add(node.id);
    if (typeof node.value === 'number') return node.value;
    return childrenOf(node.id).reduce((sum, child) => sum + valueOf(child, seen), 0);
  };
  const depthOf = (node: Node): number => {
    let depth = 0;
    let current = node.parentId;
    while (current && byId.has(current)) {
      depth += 1;
      current = byId.get(current)!.parentId;
    }
    return depth;
  };

  const levels = new Map<number, Node[]>();
  for (const item of items) {
    const depth = depthOf(item);
    levels.set(depth, [...(levels.get(depth) ?? []), item]);
  }
  const depthCount = levels.size;
  const columnWidth = ctx.area.width / depthCount;

  const positions = new Map<string, { x: number; y: number; width: number; height: number }>();
  for (const [depth, nodes] of levels) {
    const step = CHIP_HEIGHT + CHIP_GAP;
    const blockHeight = nodes.length * CHIP_HEIGHT + (nodes.length - 1) * CHIP_GAP;
    let cursor = ctx.area.y + Math.max(0, (ctx.area.height - blockHeight) / 2);
    for (const node of nodes) {
      positions.set(node.id, {
        x: ctx.area.x + columnWidth * depth + COLUMN_INSET,
        y: cursor,
        width: Math.max(64, columnWidth - COLUMN_INSET * 2),
        height: CHIP_HEIGHT,
      });
      cursor += step;
    }
  }

  const parts: string[] = [ctx.title()];

  // 缎带：父级右缘按子级份额切开，逐段连到子级左缘
  for (const node of items) {
    const parent = node.parentId ? byId.get(node.parentId) : undefined;
    if (!parent || depthOf(node) !== depthOf(parent) + 1) continue;
    const from = positions.get(parent.id);
    const to = positions.get(node.id);
    if (!from || !to) continue;

    const siblings = childrenOf(parent.id);
    const total = siblings.reduce((sum, child) => sum + valueOf(child), 0) || 1;
    const bandSpan = CHIP_HEIGHT - 8;
    let offset = 0;
    for (const child of siblings) {
      const segment = (bandSpan * valueOf(child)) / total;
      if (child.id === node.id) {
        const target = positions.get(child.id)!;
        const fromY = from.y + 4 + offset;
        const toY = target.y + CHIP_HEIGHT / 2 - segment / 2;
        parts.push(
          renderPolygon({
            points: [
              { x: from.x + from.width, y: fromY },
              { x: to.x, y: toY },
              { x: to.x, y: toY + segment },
              { x: from.x + from.width, y: fromY + segment },
            ],
            fill: ctx.color((depthOf(node) + 1) % 6),
            stroke: 'none',
            opacity: 0.32,
          }),
        );
        break;
      }
      offset += segment;
    }
  }

  for (const node of items) {
    const position = positions.get(node.id);
    if (!position) continue;
    const isRoot = depthOf(node) === 0;
    parts.push(
      renderPanel({
        x: position.x,
        y: position.y,
        width: position.width,
        height: position.height,
        radius: 8,
        fill: isRoot ? ctx.color(0) : DIAGRAM.cardFill,
        stroke: isRoot ? 'none' : DIAGRAM.cardStroke,
        strokeWidth: 1.2,
        opacity: isRoot ? 0.9 : 1,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + node.id.length,
      }),
      renderTextBlock({
        lines: [truncateText(node.label, position.width + 30, FONT.archItem)],
        x: position.x + position.width / 2,
        y: position.y + position.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: isRoot ? DIAGRAM.markInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: isRoot ? 700 : 500,
      }),
    );
  }

  return parts.join('');
}

export const hierarchicalFlowDefinition: ChartDefinition<'HierarchicalFlow'> = {
  type: 'HierarchicalFlow',
  name: '层级流向图',
  use: '层级拆分与量级流转、预算分解、结构流量',
  fields: 'items 的 label 为节点名、parentId 为上级、value 为量级（决定缎带宽度）',
  dataShape: 'items',
  render,
};
