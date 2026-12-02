import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 课程地图：学期横带排布，带头标学期与总学分，带内课程卡流式铺开。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const terms = [...new Set(items.map((item) => item.group?.trim() || '学期'))];
  const headerH = 30;
  const cardH = 78;
  const bandHeight = Math.min(headerH + cardH + SPACE.md, (ctx.area.height - SPACE.lg * (terms.length - 1)) / terms.length);
  const parts: string[] = [ctx.title()];

  terms.forEach((term, index) => {
    const y = ctx.area.y + (bandHeight + SPACE.lg) * index;
    const family = familyOf(ctx.color(index % 6));
    const members = items.filter((item) => (item.group?.trim() || '学期') === term);
    const credits = members.reduce((sum, member) => sum + (member.value ?? 0), 0);
    const cardWidth = Math.min(190, (ctx.area.width - SPACE.lg * (members.length + 1)) / Math.max(1, members.length));
    const cardY = y + headerH;

    parts.push(
      renderTextBlock({
        lines: [term],
        x: ctx.area.x,
        y: y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`共 ${credits} 学分`],
        x: ctx.area.x + ctx.metrics.width(term, FONT.archItem) + SPACE.md,
        y: y + FONT.archItem,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );

    members.forEach((member, memberIndex) => {
      const x = ctx.area.x + memberIndex * (cardWidth + SPACE.lg);
      parts.push(
        renderCellCard({ x, y: cardY, width: cardWidth, height: bandHeight - headerH }, member.label, member.description, {
          font: options.font,
          handDrawn: options.isHandDrawn,
          seed: options.seed + memberIndex,
        }),
        renderTextBlock({
          lines: [`${member.value ?? 0} 学分`],
          x: x + cardWidth - SPACE.md,
          y: cardY + (member.description ? 60 : 42),
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'end',
        }),
      );
    });
  });

  return parts.join('');
}

export const curriculumMapDefinition: ChartDefinition<'CurriculumMap'> = {
  type: 'CurriculumMap',
  name: '课程地图',
  use: '培养方案总览、学期课表规划、学分核对',
  fields: 'items 的 group 为学期、label 为课程名、description 为课程说明、value 为学分',
  dataShape: 'items',
  render,
};
