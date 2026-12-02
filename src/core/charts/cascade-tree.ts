import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutTree } from '../layout/engines/index.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 传播级联树：转发链层级展开，色条深浅随转发量。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const shares = items.map((item) => item.value ?? 0);
  const maxShares = Math.max(...shares, 1);
  const accent = familyOf(ctx.color(2)).accent;
  const colorOf = (value?: number) => tint(accent, 0.9 - (Math.max(0, value ?? 0) / maxShares) * 0.85);

  const layout = layoutTree({
    nodes: items.map((item) => ({ id: item.id, label: item.label, parentId: item.parentId })),
    area: ctx.area,
    spacing: spacingFor(hints),
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(items.map((item) => [item.id, item]));

  const body: string[] = [];
  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.5,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  }
  for (const [index, node] of layout.nodes.entries()) {
    const item = byId.get(node.id);
    if (!item) continue;
    const shares = item.value ?? 0;
    body.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: shares > 0 ? `${shares} 次转发` : item.description,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: colorOf(shares),
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const cascadeTreeDefinition: ChartDefinition<'CascadeTree'> = {
  type: 'CascadeTree',
  name: '传播级联树',
  use: '内容转发链路、谣言溯源、扩散路径还原',
  fields: 'items 的 parentId 挂上级传播者、label 为用户或内容、value 为转发数',
  dataShape: 'items',
  render,
};
