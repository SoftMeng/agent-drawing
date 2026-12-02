import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';
import { lanesFromItems, renderBoardCards, renderLane, BOARD_CARD_HEIGHT } from './board-kit.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 项目组合看板：阶段为列，项目卡色条按健康分着色。 */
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
    cardsAlong: 'column',
    maxCardHeight: BOARD_CARD_HEIGHT,
  });

  const health = (value?: number) => {
    if (value === undefined) return DIAGRAM.cardStroke;
    if (value < 50) return options.theme.dangerColor;
    if (value >= 80) return familyOf(ctx.color(3)).accent;
    return familyOf(ctx.color(0)).accent;
  };
  const parts: string[] = [];

  for (const group of layout.groups) {
    parts.push(
      renderLane(group, {
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        color: ctx.color(lanes.findIndex((lane) => lane.id === group.id)),
        orientation: 'column',
        variant: 'neutral',
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  parts.push(
    renderBoardCards(
      layout.nodes.flatMap((node) => {
        const item = byId.get(node.id);
        if (!item) return [];
        return [{ id: node.id, label: item.label, description: item.description, box: node.box, color: health(item.value) }];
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

export const portfolioBoardDefinition: ChartDefinition<'PortfolioBoard'> = {
  type: 'PortfolioBoard',
  name: '项目组合看板',
  use: '项目阶段总览、组合盘点、立项到上线流水',
  fields: 'items 的 group 为阶段、label 为项目、description 为负责人或说明、value 为健康分（0~100，低于 50 标红）',
  dataShape: 'items',
  render,
};
