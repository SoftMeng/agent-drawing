import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';
import { densityFactor } from '../layout/resolve.js';
import { lanesFromItems, renderBoardCards, renderLaneTitle } from './board-kit.js';
import { renderPanel } from '../primitives/band.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 看板：每条车道是一列，条目自上而下堆叠。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const lanes = lanesFromItems(items);
  const layout = layoutBoard({
    lanes: lanes.map((lane) => ({
      id: lane.id,
      label: lane.label,
      items: lane.items.map((item) => ({
        id: item.id,
        label: item.label,
        description: item.description,
        minWidth: 0,
        minHeight: 0,
      })),
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
    cardsAlong: 'column',
  });

  const colorOf = new Map(lanes.map((lane, index) => [lane.id, ctx.color(index)]));
  const parts: string[] = [];

  for (const group of layout.groups) {
    const color = colorOf.get(group.id) ?? ctx.color(0);
    const family = familyOf(color);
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
        handDrawn: options.isHandDrawn,
        seed: options.seed + group.id.length,
      }),
    );
    if (!group.labelPoint) continue;
    parts.push(
      renderLaneTitle(group.label ?? '', group.childIds.length, {
        x: group.labelPoint.x,
        y: group.labelPoint.y,
        color: DIAGRAM.groupInk,
        font: options.font,
        fontSize: FONT.archGroup,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const cards = layout.nodes.flatMap((node) => {
    const item = byId.get(node.id);
    if (!item) return [];
    return [
      {
        id: node.id,
        label: item.label,
        description: item.description,
        box: node.box,
        color: colorOf.get(node.groupId ?? '') ?? ctx.color(0),
      },
    ];
  });

  parts.push(
    renderBoardCards(cards, {
      font: options.font,
      fontSize: FONT.archItem,
      theme: options.theme,
      handDrawn: options.isHandDrawn,
      seed: options.seed + 11,
    }),
  );

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const kanbanDefinition: ChartDefinition<'Kanban'> = {
  type: 'Kanban',
  name: '看板',
  use: '任务流转、看板管理、状态分布',
  fields: 'items[].group 表示所属列',
  dataShape: 'items',
  render,
};
