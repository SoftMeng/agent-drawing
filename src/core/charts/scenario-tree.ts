import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { layoutTree } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 场景树：分支展开 + 概率标注，叶节点深浅随收益。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutTree({
    nodes: items.map((item) => ({ id: item.id, label: item.label, description: item.description, parentId: item.parentId })),
    area: ctx.area,
    spacing: spacingFor(hints),
    direction: 'horizontal',
  });
  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(items.map((item) => [item.id, item]));
  const leaves = items.filter((item) => !items.some((child) => child.parentId === item.id));
  const leafValues = leaves.map((leaf) => leaf.value ?? 0);
  const maxValue = Math.max(...leafValues, 1);
  const accent = familyOf(ctx.color(2)).accent;
  const parts: string[] = [ctx.title()];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    const child = layout.nodes.find((node) => node.id === edge.to);
    const item = child ? byId.get(child.id) : undefined;
    const label = item?.description?.trim() || '';
    const first = edge.points.at(-2)!;
    const second = edge.points.at(-1)!;
    const mid = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    parts.push(
      renderPolyline(
        edge.points.map((point) => ({ x: point.x + offsetX, y: point.y + offsetY })),
        { color: DIAGRAM.connector, strokeWidth: 1.6, handDrawn: options.isHandDrawn, seed: options.seed + index },
      ),
    );
    if (label) {
      parts.push(
        renderTextBlock({
          lines: [label.slice(0, 8)],
          x: mid.x + offsetX,
          y: mid.y + offsetY - FONT.axisLabel * 0.5,
          fontSize: FONT.axisLabel,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'middle',
        }),
      );
    }
  });

  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    const isLeaf = !items.some((child) => child.parentId === item.id);
    const strength = Math.max(0, Math.min(1, (item.value ?? 0) / maxValue));
    parts.push(
      renderCard({
        x: node.box.x + offsetX,
        y: node.box.y + offsetY,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: isLeaf && item.value !== undefined ? `收益 ${item.value}` : undefined,
        font: options.font,
        fontSize: FONT.nodeLabel,
        fill: isLeaf ? tint(accent, 0.92 - strength * 0.7) : DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: isLeaf ? accent : undefined,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  return parts.join('');
}

export const scenarioTreeDefinition: ChartDefinition<'ScenarioTree'> = {
  type: 'ScenarioTree',
  name: '场景树',
  use: '决策分支推演、情景规划、风险分支',
  fields: 'items 的 label 为分支、parentId 为上级分支、description 为条件或概率、value 为叶节点收益',
  dataShape: 'items',
  render,
};
