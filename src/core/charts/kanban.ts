import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';

import { lanesFromItems, renderBoardCards, renderLane, BOARD_CARD_HEIGHT } from './board-kit.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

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
    spacing: spacingFor(hints),
    cardsAlong: 'column',
    maxCardHeight: BOARD_CARD_HEIGHT,
  });

  const colorOf = new Map(lanes.map((lane, index) => [lane.id, ctx.color(index)]));
  const parts: string[] = [];

  for (const group of layout.groups) {
    parts.push(
      renderLane(group, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        color: colorOf.get(group.id) ?? ctx.color(0),
        orientation: 'column',
        variant: 'neutral',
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
      },
    ];
  });

  parts.push(
    renderBoardCards(cards, {
      font: options.font,
      fontSize: FONT.archItem,
      handDrawn: options.isHandDrawn,
      seed: options.seed + 11,
      descInk: DIAGRAM.cardDescInk,
      align: 'top',
      labelWeight: 600,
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
