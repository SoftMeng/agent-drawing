import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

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
    spacing: densityFactor(hints),
    cardsAlong: 'column',
    maxCardHeight: 46,
  });

  const parts: string[] = [ctx.title()];

  layout.groups.forEach((group, index) => {
    const color = ctx.color(index % 6);
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: RADIUS.panel,
        fill: tint(color, 0.95),
        stroke: tint(color, 0.72),
        strokeWidth: 1,
      }),
    );
    if (!group.labelPoint) return;
    parts.push(
      renderTextBlock({
        lines: [group.label ?? ''],
        x: group.labelPoint.x,
        y: group.labelPoint.y,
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
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.34,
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
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: color,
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
