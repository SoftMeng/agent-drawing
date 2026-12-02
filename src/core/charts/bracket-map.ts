import type { ChartContext, ChartDefinition } from './definition.js';
import type { DiagramItem } from '../types.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { truncateText } from '../text/layout.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

const BOX_H = 44;
const ROW_GAP = 16;

/** 括弧图：目标 → 手段 → 子目标，行位按整齐树顺延，互不重叠。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const childrenOf = (id: string) => items.filter((item) => item.parentId === id);
  const goals = items.filter((item) => !item.parentId);
  if (goals.length === 0) return '';

  // 深度优先铺行：父在上，子紧随其后
  const placed: { item: DiagramItem; level: number; row: number }[] = [];
  let row = 0;
  const place = (item: DiagramItem, level: number): void => {
    const myRow = row;
    row += 1;
    placed.push({ item, level, row: myRow });
    childrenOf(item.id).forEach((child) => place(child, level + 1));
  };
  goals.forEach((goal) => place(goal, 0));

  const levelWidth = (ctx.area.width - SPACE.xl * 4) / 3;
  const columnX = [ctx.area.x, ctx.area.x + levelWidth + SPACE.xl * 2, ctx.area.x + (levelWidth + SPACE.xl * 2) * 2];
  const rowY = (index: number) => ctx.area.y + index * (BOX_H + ROW_GAP);
  const parts: string[] = [];

  for (const entry of placed) {
    const x = columnX[Math.min(entry.level, 2)]!;
    const y = rowY(entry.row);
    parts.push(
      renderSurface({
        path: shapePath('rect', levelWidth, BOX_H, options.seed + entry.row, options.isHandDrawn, 8),
        x,
        y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [truncateText(entry.item.label, levelWidth - SPACE.md * 2, FONT.archItem)],
        x: x + levelWidth / 2,
        y: y + BOX_H / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  // 括弧：父右缘 → 竖杆 → 子左缘
  const boxOf = new Map(placed.map((entry) => [entry.item.id, entry]));
  for (const entry of placed) {
    const children = childrenOf(entry.item.id);
    if (children.length === 0) continue;
    const parent = boxOf.get(entry.item.id)!;
    const parentX = columnX[Math.min(parent.level, 2)]!;
    const parentMid = rowY(parent.row) + BOX_H / 2;
    const childLevel = Math.min(parent.level + 1, 2);
    const childX = columnX[childLevel]!;
    const bracketX = childX - 14;
    parts.push(
      renderLine({
        x1: parentX + levelWidth,
        y1: parentMid,
        x2: bracketX,
        y2: parentMid,
        color: DIAGRAM.connector,
        strokeWidth: 1.4,
      }),
    );
    children.forEach((child) => {
      const childEntry = boxOf.get(child.id)!;
      const childMid = rowY(childEntry.row) + BOX_H / 2;
      parts.push(
        renderLine({
          x1: bracketX,
          y1: parentMid,
          x2: bracketX,
          y2: childMid,
          color: DIAGRAM.connector,
          strokeWidth: 1.4,
        }),
        renderLine({
          x1: bracketX,
          y1: childMid,
          x2: childX,
          y2: childMid,
          color: DIAGRAM.connector,
          strokeWidth: 1.4,
        }),
      );
    });
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const bracketMapDefinition: ChartDefinition<'BracketMap'> = {
  type: 'BracketMap',
  name: '括弧图',
  use: '目标分解、手段与子目标、指标拆解',
  fields: 'items 的 label 为内容、parentId 为上级（根为目标，父为目标为手段，父为手段为子目标）',
  dataShape: 'items',
  render,
};
