import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { layoutPack } from '../layout/engines/pack.js';
import { densityFactor } from '../layout/resolve.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 圆打包图：圆面积表示数值，父圆是子圆的容器。
 * 层级一目了然地「装」在一起，比矩形树图更柔和。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const layout = layoutPack({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      parentId: item.parentId,
      value: item.value,
    })),
    area: { x: 0, y: 0, width: ctx.area.width, height: ctx.area.height },
    spacing: densityFactor(ctx.hints),
    direction: 'vertical',
  });

  const byId = new Map(items.map((item) => [item.id, item]));
  const parts: string[] = [ctx.title()];

  // 先画大圆再画小圆：子圆压在父圆上
  const ordered = [...layout.nodes].sort((a, b) => b.box.width - a.box.width);
  for (const node of ordered) {
    const item = byId.get(node.id);
    if (!item) continue;
    const radius = node.box.width / 2;
    const isLeaf = !items.some((entry) => entry.parentId === node.id);
    const color = ctx.color(isLeaf ? 2 : 0);
    parts.push(
      renderDot({
        cx: node.box.x + radius,
        cy: node.box.y + radius,
        r: radius,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: isLeaf ? 1.2 : 2,
        opacity: isLeaf ? 0.9 : 0.5,
      }),
    );
    if (isLeaf && radius > 26) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.label, radius * 1.6, FONT.archItem)],
          x: node.box.x + radius,
          y: node.box.y + radius + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
          anchor: 'middle',
          weight: 600,
        }),
      );
    } else if (isLeaf && radius > 14) {
      const labelY = node.box.y + radius * 2 + FONT.axisLabel;
      // 标签画在圆下方，但不能越出内容区
      if (labelY + FONT.axisLabel <= ctx.area.y + ctx.area.height) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(item.label, radius * 2.2, FONT.axisLabel)],
            x: node.box.x + radius,
            y: labelY,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.cardInk,
            anchor: 'middle',
            opacity: 0.8,
          }),
        );
      }
    } else if (!isLeaf && radius > 44) {
      // 父圆的标签画在顶部空环里，避开子圆
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.label, radius * 1.4, FONT.archItem)],
          x: node.box.x + radius,
          y: node.box.y + 22 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
          anchor: 'middle',
          weight: 700,
          opacity: 0.85,
        }),
      );
    }
  }

  return parts.join('');
}

export const circlePackingDefinition: ChartDefinition<'CirclePacking'> = {
  type: 'CirclePacking',
  name: '圆打包图',
  use: '层级占比、嵌套构成、体量对比',
  fields: 'items 的 label 为节点名、parentId 为上级、value 为数值（叶子缺省按 1）',
  dataShape: 'items',
  render,
};
