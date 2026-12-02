import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { shapePath } from '../shape/paths.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 用药时间表：按时段分列，列内是药品卡。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const periods = [...new Set(items.map((item) => item.group?.trim() || '随时'))];
  const columnWidth = ctx.area.width / periods.length;
  const headerH = 38;
  const parts: string[] = [ctx.title()];

  periods.forEach((period, index) => {
    const x = ctx.area.x + columnWidth * index;
    const family = familyOf(ctx.color(index % 6));
    const members = items.filter((item) => (item.group?.trim() || '随时') === period);

    // 时段带：accent 底 + 白字，与列内卡片形成层级
    parts.push(
      renderSurface({
        path: shapePath('rect', columnWidth - SPACE.md, headerH, options.seed + index, options.isHandDrawn, 10),
        x: x + SPACE.sm,
        y: ctx.area.y,
        fill: family.accent,
      }),
      renderTextBlock({
        lines: [period],
        x: x + columnWidth / 2,
        y: ctx.area.y + headerH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(family.accent),
        anchor: 'middle',
        weight: 700,
      }),
    );

    members.forEach((member, memberIndex) => {
      parts.push(
        renderCellCard(
          {
            x: x + SPACE.sm,
            y: ctx.area.y + headerH + 14 + memberIndex * 64,
            width: columnWidth - SPACE.sm * 2,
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

export const medicationScheduleDefinition: ChartDefinition<'MedicationSchedule'> = {
  type: 'MedicationSchedule',
  name: '用药时间表',
  use: '用药依从性管理、护理排班、剂量核对',
  fields: 'items 的 group 为服药时段、label 为药品名、description 为剂量说明',
  dataShape: 'items',
  render,
};
