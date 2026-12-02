import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 发布列车：每列车一个窗口，列车内是随车发布的内容。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const trains = [...new Set(items.map((item) => item.group?.trim() || '列车'))];
  const plot = { x: ctx.area.x, y: ctx.area.y + 40, width: ctx.area.width, height: ctx.area.height - 70 };
  const columnWidth = plot.width / trains.length;
  const parts: string[] = [];

  trains.forEach((train, index) => {
    const members = items.filter((item) => (item.group?.trim() || '列车') === train);
    const x = plot.x + columnWidth * index;
    const family = familyOf(ctx.color(index % 6));
    const cardHeight = 56;

    parts.push(
      renderSurface({
        path: shapePath('rect', columnWidth - 24, cardHeight, options.seed + index, options.isHandDrawn, 10),
        x: x + 12,
        y: plot.y,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [train],
        x: x + columnWidth / 2,
        y: plot.y + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${members.length} 项`],
        x: x + columnWidth / 2,
        y: plot.y + 44,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );

    members.forEach((member, memberIndex) => {
      // 随车内容做成定宽卡片：列再宽也不拉长卡片，避免大片空白
      const cardWidth = Math.min(columnWidth - 40, 300);
      const cardX = x + (columnWidth - cardWidth) / 2;
      parts.push(
        renderSurface({
          path: shapePath('rect', cardWidth, 40, options.seed + memberIndex, options.isHandDrawn, 8),
          x: cardX,
          y: plot.y + cardHeight + 16 + memberIndex * 48,
          fill: DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [member.label],
          x: cardX + cardWidth / 2,
          y: plot.y + cardHeight + 36 + memberIndex * 48,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const releaseTrainDefinition: ChartDefinition<'ReleaseTrain'> = {
  type: 'ReleaseTrain',
  name: '发布列车图',
  use: '发布节奏、批量上线窗口、随车内容',
  fields: 'items 的 group 为列车窗口、label 为随车内容',
  dataShape: 'items',
  render,
};
