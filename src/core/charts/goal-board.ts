import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';

import { renderCard } from '../primitives/card.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT, RADIUS } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 进度条厚度与卡片内边距。 */
const BAR_H = 4;
const PAD = 10;
/** 右上角百分比预留的宽度。 */
const VALUE_SPACE = 46;

/**
 * 目标板：按维度分列，每列若干目标卡。
 * 卡片底部是完成度进度条，右上角是百分比。
 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font, isHandDrawn, seed } = options;

  const lanes: { id: string; label: string; items: typeof items }[] = [];
  for (const item of items) {
    const key = item.group?.trim() || '目标';
    const lane = lanes.find((entry) => entry.id === key);
    if (lane) lane.items.push(item);
    else lanes.push({ id: key, label: key, items: [item] });
  }

  const layout = layoutBoard({
    lanes: lanes.map((lane) => ({
      id: lane.id,
      label: lane.label,
      items: lane.items.map((item) => ({
        id: item.id,
        label: item.label,
        description: item.description,
        minWidth: 140,
        minHeight: 56,
      })),
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
    cardsAlong: 'column',
    maxCardHeight: 104,
    maxCardWidth: 320,
  });

  const laneColor = new Map(lanes.map((lane, index) => [lane.id, ctx.color(index % 6)]));
  const itemById = new Map(items.map((item) => [item.id, item]));
  const parts: string[] = [ctx.title()];

  for (const group of layout.groups) {
    const color = laneColor.get(group.id) ?? theme.primaryColor;
    const cards = layout.nodes.filter((node) => node.groupId === group.id);
    const bottom = cards.reduce(
      (max, node) => Math.max(max, node.box.y + node.box.height),
      group.box.y,
    );
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: Math.max(120, bottom - group.box.y + 14),
        radius: RADIUS.panel,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [group.label ?? group.id],
        x: group.box.x + PAD,
        y: group.labelPoint?.y ?? group.box.y + 22,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: SURFACE_INK,
        anchor: 'start',
        weight: 700,
      }),
    );
  }

  for (const [index, node] of layout.nodes.entries()) {
    const item = itemById.get(node.id);
    if (!item) continue;
    const color = laneColor.get(node.groupId ?? '') ?? theme.primaryColor;
    const textWidth = node.box.width - PAD * 2 - VALUE_SPACE;

    parts.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: truncateText(item.label, textWidth, FONT.archItem),
        description:
          node.box.height >= 64 && item.description
            ? truncateText(item.description, textWidth, FONT.archItem * 0.72)
            : undefined,
        font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: color,
        handDrawn: isHandDrawn,
        seed: seed + index,
        padding: PAD,
        radius: 8,
      }),
    );

    // 底部进度条
    const barY = node.box.y + node.box.height - BAR_H - 6;
    const barWidth = node.box.width - PAD * 2;
    parts.push(
      renderPanel({
        x: node.box.x + PAD,
        y: barY,
        width: barWidth,
        height: BAR_H,
        radius: BAR_H / 2,
        fill: tint(color, 0.86),
        stroke: 'none',
      }),
    );
    if (typeof item.value === 'number') {
      const percent = Math.min(100, Math.max(0, item.value));
      parts.push(
        renderPanel({
          x: node.box.x + PAD,
          y: barY,
          width: Math.max(BAR_H, (barWidth * percent) / 100),
          height: BAR_H,
          radius: BAR_H / 2,
          fill: color,
          stroke: 'none',
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [`${Math.round(percent)}%`],
          x: node.box.x + node.box.width - PAD,
          y: node.box.y + 22,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: SURFACE_INK,
          anchor: 'end',
          weight: 700,
        }),
      );
    }
  }

  return parts.join('');
}

export const goalBoardDefinition: ChartDefinition<'GoalBoard'> = {
  type: 'GoalBoard',
  name: '目标板',
  use: 'OKR、季度目标、任务达成度',
  fields: 'items 的 label 为目标、group 为维度、description 为关键结果、value 为完成度百分比',
  dataShape: 'items',
  render,
};
