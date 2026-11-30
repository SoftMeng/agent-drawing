import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { readableText, tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

interface Node {
  id: string;
  label: string;
  parentId?: string;
  value?: number;
}

/**
 * 嵌套轮廓图：每层一个圆角矩形框，子级嵌在父级里。
 * 和矩形树图的区别是不按面积说话，按「谁包含谁」说话。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const byId = new Map(items.map((item) => [item.id, item]));
  const childrenOf = (id: string) => items.filter((item) => item.parentId === id);
  const roots = items.filter((item) => !item.parentId || !byId.has(item.parentId!));
  const valueOf = (node: Node, seen = new Set<string>()): number => {
    if (seen.has(node.id)) return 0;
    seen.add(node.id);
    if (typeof node.value === 'number') return node.value;
    return childrenOf(node.id).reduce((sum, child) => sum + valueOf(child, seen), 0) || 1;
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
  const maxDepth = Math.max(...items.map((item) => depthOf(item)));
  const tints = Array.from({ length: maxDepth + 1 }, (_, index) => tint(theme.primaryColor, 0.9 - index * 0.18));

  const parts: string[] = [ctx.title()];
  const place = (nodes: Node[], x: number, y: number, width: number, height: number, depth: number) => {
    if (nodes.length === 0 || width < 30 || height < 30) return;
    const total = nodes.reduce((sum, node) => sum + valueOf(node), 0) || 1;
    // 同层横向铺开，比例按数值
    let cursor = x;
    for (const node of nodes) {
      const share = valueOf(node) / total;
      const w = width * share;
      const color = tints[Math.min(depth, tints.length - 1)]!;
      parts.push(
        renderPanel({
          x: cursor + 3,
          y: y + 3,
          width: Math.max(6, w - 6),
          height: Math.max(6, height - 6),
          radius: 10,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.4,
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + node.id.length,
        }),
      );
      if (w > 64 && height > 46) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(node.label, w - 18, FONT.archItem)],
            x: cursor + w / 2,
            y: y + 8 + FONT.archItem,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
      const children = childrenOf(node.id);
      if (children.length > 0) {
        place(children, cursor + 8, y + 34, w - 16, height - 42, depth + 1);
      }
      cursor += w;
    }
  };

  place(roots, ctx.area.x, ctx.area.y, ctx.area.width, ctx.area.height, 0);
  return parts.join('');
}

export const nestedOutlineDefinition: ChartDefinition<'NestedOutline'> = {
  type: 'NestedOutline',
  name: '嵌套轮廓图',
  use: '包含关系、范围嵌套、组织与预算的层级归属',
  fields: 'items 的 label 为节点名、parentId 为上级、value 为数值（决定宽度比例）',
  dataShape: 'items',
  render,
};
