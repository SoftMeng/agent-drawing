import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';

import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { INK } from '../theme/ink.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 左右两栏：正反对照。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const lanes = [...new Set(items.map((item) => item.group?.trim() || '其他'))].map((label) => ({
    id: label,
    label,
    items: items.filter((item) => (item.group?.trim() || '其他') === label),
  }));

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
    maxCardHeight: 46,
  });

  const parts: string[] = [ctx.title()];

  // 每栏按内容定高，两栏等高并整体居中
  const laneHeight = new Map<string, number>();
  for (const group of layout.groups) {
    const nodes = layout.nodes.filter((node) => node.groupId === group.id);
    const bottom = nodes.reduce(
      (max, node) => Math.max(max, node.box.y + node.box.height),
      group.box.y,
    );
    laneHeight.set(group.id, bottom - group.box.y + 18);
  }
  const contentHeight = Math.max(...laneHeight.values());
  const offset = Math.max(0, (ctx.area.height - contentHeight) / 2);

  layout.groups.forEach((group, index) => {
    const color = ctx.color(index % 6);
    const family = familyOf(color);
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y + offset,
        width: group.box.width,
        height: laneHeight.get(group.id) ?? group.box.height,
        radius: RADIUS.panel,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1,
      }),
    );
    if (!group.labelPoint) return;
    parts.push(
      renderTextBlock({
        lines: [group.label ?? ''],
        x: group.labelPoint.x,
        y: group.labelPoint.y + offset,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'start',
        weight: 700,
      }),
    );
  });

  const byId = new Map(items.map((item) => [item.id, item]));
  for (const node of layout.nodes) {
    const item = byId.get(node.id);
    if (!item) continue;
    const groupIndex = lanes.findIndex((lane) => lane.id === node.groupId);
    const color = ctx.color(Math.max(0, groupIndex) % 6);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, node.box.width - 28, FONT.archItem)],
        x: node.box.x + 18,
        y: node.box.y + offset + node.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: ['•'],
        x: node.box.x + 6,
        y: node.box.y + offset + node.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: INK,
        anchor: 'start',
        weight: 700,
      }),
    );
  }

  return parts.join('');
}

export const prosConsDefinition: ChartDefinition<'ProsCons'> = {
  type: 'ProsCons',
  name: '优劣对照',
  use: '方案对比、取舍说明、正反两面',
  fields: 'items[].group 表示所属侧（优点 / 缺点）',
  dataShape: 'items',
  render,
};
