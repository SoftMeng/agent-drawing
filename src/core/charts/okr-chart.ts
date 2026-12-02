import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** OKR 图：目标分区 + 关键结果进度行。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const objectives = items.filter((item) => !item.parentId);
  const keyResults = items.filter((item) => item.parentId && objectives.some((objective) => objective.id === item.parentId));
  const accent = familyOf(ctx.color(2)).accent;
  const headH = 34;
  const bandH = 40;
  const rows = objectives.length + keyResults.length;
  const rowH = Math.min(52, (ctx.area.height - SPACE.sm - objectives.length * bandH) / Math.max(1, rows - objectives.length));
  const parts: string[] = [ctx.title()];
  let cursor = ctx.area.y + (ctx.area.height - SPACE.sm - objectives.length * (bandH + SPACE.md) - keyResults.length * rowH) / 2;

  objectives.forEach((objective, objectiveIndex) => {
    const members = keyResults.filter((keyResult) => keyResult.parentId === objective.id);
    const average = members.length
      ? members.reduce((sum, member) => sum + (member.value ?? 0), 0) / members.length
      : (objective.value ?? 0);

    parts.push(
      renderSurface({
        path: shapePath('rect', ctx.area.width, bandH, options.seed + objectiveIndex, options.isHandDrawn, 8),
        x: ctx.area.x,
        y: cursor,
        fill: accent,
        opacity: 0.1,
      }),
      renderTextBlock({
        lines: [`O${objectiveIndex + 1} · ${truncateText(objective.label, ctx.area.width - 160, FONT.archItem)}`],
        x: ctx.area.x + SPACE.md,
        y: cursor + bandH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${Math.round(average)}%`],
        x: ctx.area.x + ctx.area.width - SPACE.md,
        y: cursor + bandH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: average >= 70 ? familyOf(ctx.color(3)).accent : average >= 40 ? accent : options.theme.dangerColor,
        anchor: 'end',
        weight: 700,
      }),
    );
    cursor += bandH + SPACE.xs;

    members.forEach((member, memberIndex) => {
      const progress = Math.max(0, Math.min(100, member.value ?? 0));
      parts.push(
        renderScoreRow(
          {
            box: { x: ctx.area.x + SPACE.lg, y: cursor, width: ctx.area.width - SPACE.lg * 2, height: rowH },
            label: truncateText(`KR${objectiveIndex + 1}.${memberIndex + 1} ${member.label}`, 140, FONT.archItem),
            score: `${Math.round(progress)}%`,
            ratio: progress / 100,
            color: progress >= 70 ? familyOf(ctx.color(3)).accent : progress >= 40 ? accent : options.theme.dangerColor,
            font: options.font,
            seed: options.seed + objectiveIndex * 7 + memberIndex + 1,
            handDrawn: options.isHandDrawn,
          },
        ),
      );
      cursor += rowH;
    });
    cursor += SPACE.md;
  });

  return parts.join('');
}

export const okrChartDefinition: ChartDefinition<'OkrChart'> = {
  type: 'OkrChart',
  name: 'OKR 图',
  use: '目标与关键结果、季度对齐、进度追踪',
  fields: 'items 无 parentId 的为目标（O），带 parentId 的为关键结果（KR）、value 为进度（0~100）',
  dataShape: 'items',
  render,
};
