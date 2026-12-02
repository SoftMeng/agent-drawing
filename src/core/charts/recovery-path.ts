import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderTextBlock } from '../text/render.js';
import { renderProportionBar } from './vital-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 康复路径：阶段分列，列内是事项卡，列头带完成度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const phases = [...new Set(items.map((item) => item.group?.trim() || '阶段'))];
  const columnWidth = ctx.area.width / phases.length;
  const headerH = 34;
  const parts: string[] = [ctx.title()];

  phases.forEach((phase, index) => {
    const x = ctx.area.x + columnWidth * index;
    const family = familyOf(ctx.color(index % 6));
    const members = items.filter((item) => (item.group?.trim() || '阶段') === phase);
    const progress = members.length
      ? members.reduce((sum, member) => sum + (member.value ?? 0), 0) / members.length / 100
      : 0;

    parts.push(
      renderTextBlock({
        lines: [phase],
        x: x + SPACE.md,
        y: ctx.area.y + headerH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${Math.round(progress * 100)}%`],
        x: x + columnWidth - SPACE.md,
        y: ctx.area.y + headerH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
      renderProportionBar(
        { x: x + SPACE.md, y: ctx.area.y + headerH + 4, width: columnWidth - SPACE.md * 2, height: 6 },
        progress,
        family.accent,
        { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
      ),
    );

    members.forEach((member, memberIndex) => {
      parts.push(
        renderCellCard(
          {
            x: x + SPACE.md,
            y: ctx.area.y + headerH + 22 + memberIndex * 62,
            width: columnWidth - SPACE.md * 2,
            height: 54,
          },
          member.label,
          member.description,
          { font: options.font, handDrawn: options.isHandDrawn, seed: options.seed + memberIndex },
        ),
      );
    });
  });

  return parts.join('');
}

export const recoveryPathDefinition: ChartDefinition<'RecoveryPath'> = {
  type: 'RecoveryPath',
  name: '康复路径图',
  use: '康复阶段推进、护理路径、术后随访安排',
  fields: 'items 的 group 为康复阶段、label 为事项、description 为说明、value 为该事项完成度（0~100）',
  dataShape: 'items',
  render,
};
