import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';

import { lanesFromItems, renderBoardCards, renderLane } from './board-kit.js';
import { renderArrow } from '../primitives/connector.js';
import { DIAGRAM } from '../theme/diagram.js';
import { ARROW_GAP, FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 泳道图：每条泳道一行，步骤自左向右推进。 */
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
    cardsAlong: 'row',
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
        orientation: 'row',
      }),
    );
  }

  // 车道内的步骤顺序：相邻卡片之间画流向箭头
  const byLane = new Map<string, string[]>();
  for (const node of layout.nodes) {
    const key = node.groupId ?? '';
    byLane.set(key, [...(byLane.get(key) ?? []), node.id]);
  }
  const boxOf = new Map(layout.nodes.map((node) => [node.id, node.box]));
  for (const ids of byLane.values()) {
    for (let i = 0; i < ids.length - 1; i += 1) {
      const from = boxOf.get(ids[i]!);
      const to = boxOf.get(ids[i + 1]!);
      if (!from || !to) continue;
      parts.push(
        renderArrow({
          x1: from.x + from.width,
          y1: from.y + from.height / 2,
          x2: to.x - ARROW_GAP,
          y2: to.y + to.height / 2,
          color: DIAGRAM.connector,
          strokeWidth: options.theme.strokeWidth,
          handDrawn: options.isHandDrawn,
          seed: options.seed + i,
          marker: ctx.marker,
        }),
      );
    }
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

export const swimlaneDefinition: ChartDefinition<'Swimlane'> = {
  type: 'Swimlane',
  name: '泳道图',
  use: '跨角色流程、审批链路、跨部门协作',
  fields: 'items[].group 表示所属泳道',
  dataShape: 'items',
  render,
};
