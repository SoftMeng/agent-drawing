import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { INK } from '../theme/ink.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 考试记分卡：科目得分对满分的比例条 + 等级注记。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && (item.secondary ?? 0) > 0,
  );
  if (items.length === 0) return '';

  const rowH = Math.min(52, (ctx.area.height - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const full = item.secondary ?? 100;
    const score = item.value ?? 0;
    const grade = item.description?.trim();
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = ctx.area.y + rowH * index;

    parts.push(
      renderScoreRow(
        {
          box: { x: ctx.area.x, y, width: ctx.area.width - 64, height: rowH },
          label: item.label,
          score: `${score} / ${full}`,
          ratio: score / full,
          color,
          font: options.font,
          seed: options.seed + index,
          handDrawn: options.isHandDrawn,
        },
      ),
    );
    if (grade) {
      parts.push(
        renderTextBlock({
          lines: [grade],
          x: ctx.area.x + ctx.area.width,
          y: y + rowH / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: INK,
          anchor: 'end',
          weight: 600,
        }),
      );
    }
  });

  return parts.join('');
}

export const examScorecardDefinition: ChartDefinition<'ExamScorecard'> = {
  type: 'ExamScorecard',
  name: '考试记分卡',
  use: '成绩单可视化、科目对比、家长会汇报',
  fields: 'items 的 label 为科目、value 为得分、secondary 为满分、description 为等级',
  dataShape: 'items',
  render,
};
