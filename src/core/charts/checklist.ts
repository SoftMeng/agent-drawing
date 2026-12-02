import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderTick } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 清单：带勾选框的待办列表，顶部一条完成度进度。
 * 事项多、完成少时，一眼看到「还差多少」。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const done = items.filter((item) => (item.value ?? 0) >= 1).length;
  const ratio = done / items.length;

  const barHeight = 6;
  const headerBand = FONT.archGroup * 2.2;
  const available = ctx.area.height - headerBand;
  const rowHeight = Math.min(76, available / items.length);
  const listTop = ctx.area.y + headerBand + Math.max(0, (available - rowHeight * items.length) / 2);
  const boxSize = Math.min(22, rowHeight * 0.6);

  const parts: string[] = [
    ctx.title(),
    renderTextBlock({
      lines: [`${done} / ${items.length} 已完成`],
      x: ctx.area.x,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
    renderTextBlock({
      lines: [`${Math.round(ratio * 100)}%`],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + FONT.archGroup,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.primaryColor,
      anchor: 'end',
      weight: 700,
    }),
    renderPanel({
      x: ctx.area.x,
      y: ctx.area.y + headerBand - barHeight - 4,
      width: ctx.area.width,
      height: barHeight,
      radius: barHeight / 2,
      fill: DIAGRAM.groupFill,
      stroke: 'none',
    }),
    renderPanel({
      x: ctx.area.x,
      y: ctx.area.y + headerBand - barHeight - 4,
      width: Math.max(barHeight, ctx.area.width * ratio),
      height: barHeight,
      radius: barHeight / 2,
      fill: theme.primaryColor,
      stroke: 'none',
    }),
  ];

  items.forEach((item, index) => {
    const y = listTop + rowHeight * index;
    const finished = (item.value ?? 0) >= 1;
    const markX = ctx.area.x + boxSize / 2;
    const markY = y + 4 + boxSize / 2;

    parts.push(
      renderPanel({
        x: ctx.area.x,
        y: y + 4,
        width: boxSize,
        height: boxSize,
        radius: 6,
        fill: finished ? theme.primaryColor : 'none',
        stroke: finished ? 'none' : DIAGRAM.cardStroke,
        strokeWidth: 1.6,
      }),
    );
    if (finished) {
      parts.push(
        renderTick('yes', markX, markY, boxSize * 0.62, DIAGRAM.markInk),
      );
    }
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, ctx.area.width - boxSize - SPACE.lg * 2, FONT.archGroup)],
        x: ctx.area.x + boxSize + SPACE.lg,
        y: markY + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: finished ? DIAGRAM.groupInk : DIAGRAM.cardInk,
        anchor: 'start',
        weight: finished ? 400 : 500,
        opacity: finished ? 0.72 : 1,
      }),
    );
    if (item.description) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.description, ctx.area.width - boxSize - SPACE.lg * 2, FONT.archItem)],
          x: ctx.area.x + boxSize + SPACE.lg,
          y: markY + FONT.archGroup * 0.34 + FONT.archItem * 1.45,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.75,
        }),
      );
    }
  });

  return parts.join('');
}

export const checklistDefinition: ChartDefinition<'Checklist'> = {
  type: 'Checklist',
  name: '清单',
  use: '待办清单、验收项、打卡表',
  fields: 'items 的 label 为事项、description 为备注、value ≥ 1 表示已完成',
  dataShape: 'items',
  render,
};
