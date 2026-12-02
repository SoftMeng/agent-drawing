import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { layoutTree } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 需求关系图： epic → story 层级展开，色条深浅随优先级。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const accent = familyOf(ctx.color(2)).accent;
  const colorOf = (priority?: number) => {
    const ratio = Math.max(0, Math.min(100, priority ?? 0)) / 100;
    return tint(accent, 0.9 - ratio * 0.85);
  };

  const layout = layoutTree({
    nodes: items.map((item) => ({ id: item.id, label: item.label, description: item.description, parentId: item.parentId })),
    area: ctx.area,
    spacing: spacingFor(hints),
  });
  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(items.map((item) => [item.id, item]));
  const parts: string[] = [ctx.title()];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    parts.push(
      renderPolyline(
        edge.points.map((point) => ({ x: point.x + offsetX, y: point.y + offsetY })),
        { color: DIAGRAM.connector, strokeWidth: 1.6, handDrawn: options.isHandDrawn, seed: options.seed + index },
      ),
    );
  });
  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    parts.push(
      renderCard({
        x: node.box.x + offsetX,
        y: node.box.y + offsetY,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: item.description,
        font: options.font,
        fontSize: FONT.nodeLabel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: colorOf(item.value),
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  return parts.join('');
}

export const requirementDiagramDefinition: ChartDefinition<'RequirementDiagram'> = {
  type: 'RequirementDiagram',
  name: '需求关系图',
  use: 'Epic 到 Story 的拆解、需求层级、需求结构梳理',
  fields: 'items 的 label 为需求、parentId 为上级需求、description 为说明、value 为优先级（0~100）',
  dataShape: 'items',
  render,
};
