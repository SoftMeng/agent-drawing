import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutPack } from '../layout/engines/pack.js';
import { densityFactor } from '../layout/resolve.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 气泡层级图：圆面积表示占比，父级圆是子级圆的容器。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutPack({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      parentId: item.parentId,
      value: item.value,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const byId = new Map(items.map((item) => [item.id, item]));
  const hasChild = new Set(
    items.map((item) => item.parentId).filter((id): id is string => Boolean(id)),
  );
  const parts: string[] = [];

  // 容器圆先画，叶子圆后画
  const ordered = [...layout.nodes].sort((a, b) => b.box.width - a.box.width);

  ordered.forEach((node, index) => {
    if (node.id === '__root__') return;
    const radius = node.box.width / 2;
    const cx = node.box.x + radius;
    const cy = node.box.y + radius;
    const color = ctx.color(index % 6);
    const family = familyOf(color);
    const container = hasChild.has(node.id);

    parts.push(
      renderDot({
        cx,
        cy,
        r: radius,
        fill: container ? family.fill : tint(color, 0.55),
        stroke: container ? family.stroke : tint(color, 0.45),
        strokeWidth: container ? 1.2 : 1.4,
      }),
    );

    const item = byId.get(node.id);
    if (!item) return;
    const fontSize = FONT.archItem;
    const textWidth = ctx.metrics.width(item.label, fontSize);

    if (container) {
      // 容器名字贴在圆的上沿，内部留给子圆
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.label, radius * 1.8, fontSize)],
          x: cx,
          y: cy - radius + fontSize * 1.4,
          fontSize,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
      return;
    }

    const inside = radius >= 16 && textWidth <= radius * 1.6;
    parts.push(
      renderTextBlock({
        lines: [inside ? item.label : truncateText(item.label, radius * 2.4, fontSize)],
        x: cx,
        y: inside ? cy + fontSize * 0.35 : cy + radius + 15,
        fontSize,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: inside ? DIAGRAM.cardInk : DIAGRAM.groupInk,
        anchor: 'middle',
        weight: inside ? 600 : 500,
        opacity: inside ? 1 : 0.85,
      }),
    );
  });

  return `${ctx.title()}<g transform="translate(${ctx.area.x}, ${ctx.area.y})">${parts.join('')}</g>`;
}

export const bubbleHierarchyDefinition: ChartDefinition<'BubbleHierarchy'> = {
  type: 'BubbleHierarchy',
  name: '气泡层级图',
  use: '层级占比、组织规模、品类构成',
  fields: 'items[].parentId 与 items[].value',
  dataShape: 'items',
  render,
};
