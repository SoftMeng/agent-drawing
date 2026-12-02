import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { layoutTree } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';


/** 技能树：层级展开，节点深浅随掌握度变化。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { theme, font, textBehavior, isHandDrawn, seed } = options;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const accent = familyOf(ctx.color(2)).accent;
  // 掌握度越高，卡左侧色条越饱和
  const colorOf = (mastery?: number) => {
    const ratio = Math.max(0, Math.min(100, mastery ?? 0)) / 100;
    return tint(accent, 0.9 - ratio * 0.85);
  };

  const layout = layoutTree({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
    })),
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
        strokeWidth: 1.6,
        handDrawn: isHandDrawn,
        seed: seed + index,
      }),
    );
  }
  for (const [index, node] of layout.nodes.entries()) {
    const item = byId.get(node.id);
    if (!item) continue;
    body.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: item.description,
        font,
        fontSize: FONT.nodeLabel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: colorOf(item.value),
        handDrawn: isHandDrawn,
        seed: seed + index,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const skillTreeDefinition: ChartDefinition<'SkillTree'> = {
  type: 'SkillTree',
  name: '技能树',
  use: '技能体系盘点、成长地图、团队技能画像',
  fields: 'items 的 parentId 挂上级技能、label 为技能名、value 为掌握度（0~100）',
  dataShape: 'items',
  render,
};
