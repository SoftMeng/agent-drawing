import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 进度报告：科目完成度 + 目标刻度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const headerH = 26;
  const rows = Math.min(64, (ctx.area.height - headerH - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  parts.push(
    renderTextBlock({
      lines: ['科目'],
      x: ctx.area.x,
      y: ctx.area.y + 12,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
    }),
    renderTextBlock({
      lines: ['完成度 / 目标'],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + 12,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
    }),
  );

  items.forEach((item, index) => {
    const progress = Math.max(0, Math.min(100, item.value ?? 0));
    const target = item.secondary;
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = ctx.area.y + headerH + rows * index;

    parts.push(
      renderScoreRow(
        {
          box: { x: ctx.area.x, y, width: ctx.area.width, height: rows },
          label: truncateText(item.label, 200, FONT.archItem),
          score: target !== undefined ? `${progress}% / ${Math.round(target)}%` : `${progress}%`,
          ratio: progress / 100,
          target: target !== undefined ? target / 100 : undefined,
          color,
          font: options.font,
          seed: options.seed + index,
          handDrawn: options.isHandDrawn,
        },
      ),
    );
  });

  return parts.join('');
}

export const progressReportDefinition: ChartDefinition<'ProgressReport'> = {
  type: 'ProgressReport',
  name: '进度报告',
  use: '学习进度追踪、课程完成度、阶段汇报',
  fields: 'items 的 label 为科目或任务、value 为完成度（0~100）、secondary 为目标（0~100）',
  dataShape: 'items',
  render,
};
