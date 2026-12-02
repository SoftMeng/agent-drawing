import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';
import { lanesFromItems, renderBoardCards, renderLane, BOARD_CARD_HEIGHT } from './board-kit.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 路线图泳道：团队为横向泳道，工作项沿行排布，description 作时间标注。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const lanes = lanesFromItems(items);
  const layout = layoutBoard({
    lanes: lanes.map((lane) => ({
      id: lane.id,
      label: lane.label,
      items: lane.items.map((item) => ({ id: item.id, label: item.label, description: item.description, minWidth: 0, minHeight: 0 })),
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
    cardsAlong: 'row',
    maxCardHeight: BOARD_CARD_HEIGHT,
  });

  const parts: string[] = [];
  for (const group of layout.groups) {
    parts.push(
      renderLane(group, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        color: ctx.color(lanes.findIndex((lane) => lane.id === group.id)),
        orientation: 'row',
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  parts.push(
    renderBoardCards(
      layout.nodes.flatMap((node) => {
        const item = byId.get(node.id);
        if (!item) return [];
        return [{ id: node.id, label: item.label, description: item.description, box: node.box }];
      }),
      {
        font: options.font,
        fontSize: FONT.archItem,
        handDrawn: options.isHandDrawn,
        seed: options.seed + 11,
        descInk: DIAGRAM.cardDescInk,
        align: 'top',
        labelWeight: 600,
      },
    ),
  );

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const roadmapSwimlaneDefinition: ChartDefinition<'RoadmapSwimlane'> = {
  type: 'RoadmapSwimlane',
  name: '路线图泳道',
  use: '多团队路线图、季度排期、产品线并行规划',
  fields: 'items 的 group 为泳道（团队或产品线）、label 为工作项、description 为时间段',
  dataShape: 'items',
  render,
};
