import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 迁移路线：阶段横向推进，阶段内列事项。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const phases = [...new Set(items.map((item) => item.group?.trim() || '阶段'))];
  const plot = { x: ctx.area.x, y: ctx.area.y + 50, width: ctx.area.width, height: ctx.area.height - 80 };
  const columnWidth = plot.width / phases.length;
  const parts: string[] = [];

  parts.push(
    renderLine({
      x1: ctx.area.x,
      y1: ctx.area.y + 30,
      x2: ctx.area.x + plot.width,
      y2: ctx.area.y + 30,
      color: DIAGRAM.connector,
      strokeWidth: 1.5,
    }),
    renderTextBlock({
      lines: ['现在'],
      x: ctx.area.x,
      y: ctx.area.y + 16,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'start',
    }),
    renderTextBlock({
      lines: ['完成'],
      x: ctx.area.x + plot.width,
      y: ctx.area.y + 16,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  );

  phases.forEach((phase, index) => {
    const members = items.filter((item) => (item.group?.trim() || '阶段') === phase);
    const x = plot.x + columnWidth * index;
    const family = familyOf(ctx.color(index % 6));
    parts.push(
      renderSurface({
        path: shapePath('rect', columnWidth - 20, 6, options.seed + index, options.isHandDrawn, 3),
        x: x + 10,
        y: plot.y - 22,
        fill: family.accent,
        opacity: 0.85,
      }),
      renderTextBlock({
        lines: [phase],
        x: x + columnWidth / 2,
        y: plot.y + 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 700,
      }),
    );

    members.forEach((member, memberIndex) => {
      const y = plot.y + 28 + memberIndex * 52;
      // 事项卡定宽并居中：列再宽也不拉长卡片
      const cardWidth = Math.min(columnWidth - 40, 300);
      const cardX = x + (columnWidth - cardWidth) / 2;
      parts.push(
        renderSurface({
          path: shapePath('rect', cardWidth, 42, options.seed + memberIndex, options.isHandDrawn, 8),
          x: cardX,
          y,
          fill: DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [member.label],
          x: cardX + cardWidth / 2,
          y: y + 26,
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

export const migrationPlanDefinition: ChartDefinition<'MigrationPlan'> = {
  type: 'MigrationPlan',
  name: '迁移路线图',
  use: '系统迁移、技术改造、分阶段落地',
  fields: 'items 的 group 为阶段、label 为事项',
  dataShape: 'items',
  render,
};
