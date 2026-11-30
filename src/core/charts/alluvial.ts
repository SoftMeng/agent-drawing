import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutAlluvial } from '../layout/engines/alluvial.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 冲积图：时间从左到右，各分类的流量在阶段之间流动。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const stages = [...new Set(items.map((item) => item.group?.trim() || '本期'))];
  const categories = [...new Set(items.map((item) => item.label.trim()))];

  const layout = layoutAlluvial({
    stages,
    categories: categories.map((id) => ({ id, label: id })),
    cells: items.map((item) => ({
      stage: item.group?.trim() || '本期',
      category: item.label.trim(),
      value: item.value!,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const colorOf = new Map(categories.map((category, index) => [category, ctx.color(index % 6)]));
  const parts: string[] = [ctx.title()];

  // 缎带先画
  for (const edge of layout.edges) {
    const category = edge.id.split('-').pop() ?? '';
    const color = colorOf.get(category) ?? ctx.color(0);
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: tint(color, 0.42),
        stroke: theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.85,
      }),
    );
  }

  // 阶段柱：每个阶段按分类堆叠，读者一眼看到构成
  for (const node of layout.nodes) {
    const category = node.id.split('|').pop() ?? '';
    const color = colorOf.get(category) ?? ctx.color(0);
    parts.push(
      renderPanel({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        radius: 3,
        fill: color,
        stroke: 'none',
      }),
    );
  }

  // 阶段标题与分类名
  for (const group of layout.groups) {
    if (!group.labelPoint) continue;
    parts.push(
      renderTextBlock({
        lines: [group.label ?? ''],
        x: group.labelPoint.x,
        y: group.labelPoint.y,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  categories.forEach((category) => {
    const color = colorOf.get(category) ?? ctx.color(0);
    const first = layout.nodes.find((node) => node.id.endsWith(`|${category}`));
    if (!first) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(category, 100, FONT.archItem)],
        x: first.box.x - 8,
        y: first.box.y + first.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const alluvialDefinition: ChartDefinition<'Alluvial'> = {
  type: 'Alluvial',
  name: '冲积图',
  use: '人群随时间的迁移、构成变化、流量留存',
  fields: 'items 的 label 为分类、group 为时间点、value 为流量',
  dataShape: 'items',
  render,
};
