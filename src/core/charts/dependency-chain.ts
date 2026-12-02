import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 依赖链：前置关系分列排布，正交连线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const byId = new Map(items.map((item) => [item.id, item]));
  const depthOf = new Map<string, number>();
  const depth = (id: string, seen = new Set<string>()): number => {
    if (depthOf.has(id)) return depthOf.get(id)!;
    const item = byId.get(id);
    if (!item?.parentId || seen.has(id) || !byId.has(item.parentId)) return 0;
    seen.add(id);
    const value = depth(item.parentId, seen) + 1;
    depthOf.set(id, value);
    return value;
  };
  items.forEach((item) => depth(item.id));
  const maxDepth = Math.max(...depthOf.values(), 0);

  const columnWidth = ctx.area.width / (maxDepth + 1);
  const columns: (typeof items)[] = Array.from({ length: maxDepth + 1 }, () => []);
  items.forEach((item) => columns[depthOf.get(item.id) ?? 0]!.push(item));
  const rows = Math.max(...columns.map((column) => column.length), 1);
  const cardHeight = Math.min(64, (ctx.area.height - SPACE.sm) / rows - SPACE.xs);

  const boxOf = new Map<string, { x: number; y: number; width: number; height: number }>();
  columns.forEach((column, columnIndex) => {
    const slot = (ctx.area.height - SPACE.sm) / column.length;
    column.forEach((item, itemIndex) => {
      boxOf.set(item.id, {
        x: ctx.area.x + columnWidth * columnIndex + SPACE.md,
        y: ctx.area.y + slot * itemIndex + (slot - cardHeight) / 2,
        width: columnWidth - SPACE.md * 2,
        height: cardHeight,
      });
    });
  });

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const box = boxOf.get(item.id)!;
    const parent = item.parentId ? boxOf.get(item.parentId) : undefined;
    if (parent) {
      const midX = parent.x + parent.width + (box.x - parent.x - parent.width) / 2;
      parts.push(
        renderPolyline(
          [
            { x: parent.x + parent.width, y: parent.y + parent.height / 2 },
            { x: midX, y: parent.y + parent.height / 2 },
            { x: midX, y: box.y + box.height / 2 },
            { x: box.x, y: box.y + box.height / 2 },
          ],
          { color: DIAGRAM.connector, strokeWidth: 1.5, sharp: true, handDrawn: options.isHandDrawn, seed: options.seed + index },
        ),
      );
    }
    parts.push(
      renderCard({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        label: truncateText(item.label, box.width - SPACE.lg * 2, FONT.archItem),
        description: item.description?.trim() || undefined,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: familyOf(ctx.color(depthOf.get(item.id) ?? 0)).accent,
        ink: DIAGRAM.cardInk,
        descInk: DIAGRAM.cardDescInk,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  return parts.join('');
}

export const dependencyChainDefinition: ChartDefinition<'DependencyChain'> = {
  type: 'DependencyChain',
  name: '依赖链',
  use: '任务前置关系、发布依赖、链路依赖梳理',
  fields: 'items 的 label 为任务、parentId 为前置任务、description 为说明',
  dataShape: 'items',
  render,
};
