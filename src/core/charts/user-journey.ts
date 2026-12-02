import type { ChartContext, ChartDefinition } from './definition.js';
import { lanesFromItems, renderBoardCards, renderLane } from './board-kit.js';
import { layoutBoard } from '../layout/engines/board.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 用户旅程：阶段列 × 触点卡，列脚是情绪分。 */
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
    maxCardHeight: 64,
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
    return [{ id: node.id, label: item.label, description: item.description, box: node.box }];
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

  // 情绪分：阶段列脚上的分数条（0~100）
  const scoreOf = new Map<string, number>();
  for (const item of items) {
    const lane = item.group?.trim() || '未分类';
    scoreOf.set(lane, Math.max(scoreOf.get(lane) ?? 0, item.value ?? 0));
  }
  for (const group of layout.groups) {
    const score = scoreOf.get(group.id);
    if (score === undefined) continue;
    const barWidth = Math.min(96, group.box.width - SPACE.md * 2);
    const barX = group.box.x + SPACE.md;
    const barY = group.box.y + group.box.height + 14;
    const family = familyOf(colorOf.get(group.id) ?? ctx.color(0));
    parts.push(
      renderPanel({
        x: barX,
        y: barY,
        width: barWidth,
        height: 6,
        radius: 3,
        fill: DIAGRAM.emptyCell,
      }),
      renderPanel({
        x: barX,
        y: barY,
        width: Math.max(4, (barWidth * Math.min(100, Math.max(0, score))) / 100),
        height: 6,
        radius: 3,
        fill: family.accent,
      }),
      renderTextBlock({
        lines: [`情绪 ${Math.round(score)}`],
        x: barX + barWidth + 8,
        y: barY + 6,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const userJourneyDefinition: ChartDefinition<'UserJourney'> = {
  type: 'UserJourney',
  name: '用户旅程图',
  use: '用户体验梳理、触点盘点、情绪与痛点分析',
  fields: 'items 的 group 为阶段、label 为触点、description 为说明、value 为情绪分（0~100）',
  dataShape: 'items',
  render,
};
