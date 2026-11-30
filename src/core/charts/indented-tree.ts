import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

const ROW = 34;
const INDENT = 26;

/**
 * 缩进树：像文件目录一样逐行缩进，L 形连线挂到父级。
 * 层级深、节点多时比图形化的树更好扫读。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const childrenOf = new Map<string, string[]>();
  const roots: string[] = [];
  for (const item of items) {
    if (item.parentId && items.some((entry) => entry.id === item.parentId)) {
      childrenOf.set(item.parentId, [...(childrenOf.get(item.parentId) ?? []), item.id]);
    } else {
      roots.push(item.id);
    }
  }
  const byId = new Map(items.map((item) => [item.id, item]));

  // 深度优先展开，每个节点一行
  const rows: { id: string; depth: number }[] = [];
  const walk = (id: string, depth: number) => {
    rows.push({ id, depth });
    for (const child of childrenOf.get(id) ?? []) walk(child, depth + 1);
  };
  for (const root of roots) walk(root, 0);
  if (rows.length === 0) return '';

  const rowHeight = Math.min(ROW, (ctx.area.height - FONT.axisLabel * 2) / rows.length);
  const originY = ctx.area.y + Math.max(0, (ctx.area.height - rowHeight * rows.length) / 2);
  const valueWidth = items.some((item) => typeof item.value === 'number') ? 76 : 0;
  const labelX = ctx.area.x + 18;
  const valueX = ctx.area.x + ctx.area.width - valueWidth;

  const parts: string[] = [ctx.title()];

  rows.forEach((row, index) => {
    const item = byId.get(row.id)!;
    const y = originY + rowHeight * index + rowHeight / 2;
    const x = labelX + row.depth * INDENT;
    const hasParent = row.depth > 0;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, ctx.area.width - (x - ctx.area.x) - valueWidth - 12, FONT.archItem)],
        x,
        y: y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: hasParent ? DIAGRAM.cardInk : DIAGRAM.zoneInk,
        anchor: 'start',
        weight: hasParent ? 500 : 700,
      }),
    );

    if (typeof item.value === 'number') {
      parts.push(
        renderTextBlock({
          lines: [formatTick(item.value)],
          x: valueX,
          y: y + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: 'end',
          opacity: 0.85,
        }),
      );
    }

    // L 形连线：从父级行垂下来再折进本行
    if (hasParent) {
      const parentIndex = rows.findIndex((entry) => entry.id === item.parentId);
      if (parentIndex >= 0) {
        const parentY = originY + rowHeight * parentIndex + rowHeight / 2;
        parts.push(
          renderLine({
            x1: x - INDENT + 6,
            y1: parentY,
            x2: x - INDENT + 6,
            y2: y,
            color: DIAGRAM.connector,
            strokeWidth: 1,
            opacity: 0.45,
          }),
          renderLine({
            x1: x - INDENT + 6,
            y1: y,
            x2: x - 8,
            y2: y,
            color: DIAGRAM.connector,
            strokeWidth: 1,
            opacity: 0.45,
          }),
        );
      }
    }
  });

  return parts.join('');
}

export const indentedTreeDefinition: ChartDefinition<'IndentedTree'> = {
  type: 'IndentedTree',
  name: '缩进树',
  use: '目录结构、清单层级、深层级浏览',
  fields: 'items 的 label 为节点名、parentId 为上级、value 可选',
  dataShape: 'items',
  render,
};
