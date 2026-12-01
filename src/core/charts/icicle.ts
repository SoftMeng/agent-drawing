import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutIcicle } from '../layout/engines/icicle.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { fitText, truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 冰锥图：根在最上一条横带，每向下一层按占比纵向切分。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutIcicle({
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
  const parts: string[] = [];

  // 层级色带：内部节点占一条窄带，带上写名字
  const groupColor = new Map<string, string>();
  layout.groups.forEach((group, index) => {
    const color = ctx.color(index);
    const family = familyOf(color);
    groupColor.set(group.id, color);
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: RADIUS.panel,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1,
      }),
    );
    const label = byId.get(group.id)?.label ?? group.label ?? '';
    if (!label) return;
    const fit = fitText(label, {
      maxWidth: Math.max(10, group.box.width - 20),
      fontSize: FONT.archItem,
      behavior: 'truncate',
    });
    parts.push(
      renderTextBlock({
        lines: fit.lines,
        x: group.box.x + 10,
        y: group.box.y + group.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  // 末端格子：所属分支的浅色块，名字在上、数值在下
  const colorOf = new Map<string, string>();
  for (const group of layout.groups) {
    const color = groupColor.get(group.id);
    if (!color) continue;
    for (const childId of group.childIds) colorOf.set(childId, color);
  }

  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    const color = colorOf.get(node.id) ?? ctx.color(index % 6);
    const family = familyOf(color);
    parts.push(
      renderPanel({
        x: node.box.x + 2,
        y: node.box.y + 2,
        width: Math.max(4, node.box.width - 4),
        height: Math.max(4, node.box.height - 4),
        radius: 8,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1,
      }),
    );

    const em = ctx.metrics.width(item.label, 100) / 100;
    const room = Math.max(8, node.box.width - 12);
    const fontSize = Math.max(
      FONT.archItemMin,
      Math.min(FONT.archItem, em > 0 ? room / em : FONT.archItem),
    );
    const top = node.box.y + 14;
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, room, fontSize)],
        x: node.box.x + 10,
        y: top,
        fontSize,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (typeof item.value === 'number' && Number.isFinite(item.value)) {
      parts.push(
        renderTextBlock({
          lines: [String(Math.round(item.value * 100) / 100)],
          x: node.box.x + 10,
          y: top + fontSize * 1.5,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.7,
        }),
      );
    }
  });

  return `${ctx.title()}<g transform="translate(${ctx.area.x}, ${ctx.area.y})">${parts.join('')}</g>`;
}

export const icicleDefinition: ChartDefinition<'Icicle'> = {
  type: 'Icicle',
  name: '冰锥图',
  use: '层级构成逐层拆解、目录结构、预算分解',
  fields: 'items[].parentId 与 items[].value',
  dataShape: 'items',
  render,
};
