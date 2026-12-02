import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 学习计划：周次网格上的任务条，科目着色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const startOf = (item: (typeof items)[number]) => Math.max(1, Math.round(item.value ?? 1));
  const lengthOf = (item: (typeof items)[number]) => Math.max(1, Math.round(item.duration ?? 1));
  const weeks = Math.max(...items.map((item) => startOf(item) + lengthOf(item) - 1));
  const subjects = [...new Set(items.map((item) => item.group?.trim() || '科目'))];
  const colorOf = (subject: string) => familyOf(ctx.color(subjects.indexOf(subject) % 6)).accent;

  const nameW = 148;
  const gridX = ctx.area.x + nameW;
  const slot = (ctx.area.width - nameW) / weeks;
  const rowH = Math.min(44, (ctx.area.height - 40) / items.length);
  const gridH = rowH * items.length;
  const parts: string[] = [ctx.title()];

  for (let week = 1; week <= weeks; week += 1) {
    const x = gridX + slot * (week - 1);
    parts.push(
      renderLine({
        x1: x,
        y1: ctx.area.y,
        x2: x,
        y2: ctx.area.y + gridH,
        color: DIAGRAM.connector,
        strokeWidth: 1,
        opacity: 0.4,
      }),
      renderTextBlock({
        lines: [`第 ${week} 周`],
        x: x + slot / 2,
        y: ctx.area.y - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  }

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * index;
    const start = startOf(item);
    const length = lengthOf(item);
    const barX = gridX + slot * (start - 1) + 2;
    const barWidth = Math.max(10, slot * length - SPACE.sm);

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, nameW - SPACE.lg, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', barWidth, rowH - 14, options.seed + index, options.isHandDrawn, 7),
        x: barX,
        y: y + 7,
        fill: colorOf(item.group?.trim() || '科目'),
        opacity: 0.9,
      }),
    );

    const note = item.description?.trim();
    if (note && barWidth > note.length * FONT.archItemMin) {
      parts.push(
        renderTextBlock({
          lines: [note],
          x: barX + SPACE.sm,
          y: y + rowH / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(colorOf(item.group?.trim() || '科目')),
          anchor: 'start',
        }),
      );
    }
  });

  return parts.join('');
}

export const studyPlanDefinition: ChartDefinition<'StudyPlan'> = {
  type: 'StudyPlan',
  name: '学习计划表',
  use: '备考排期、学习任务安排、周计划追踪',
  fields: 'items 的 label 为任务、value 为起始周、duration 为持续周数、group 为科目、description 为备注',
  dataShape: 'items',
  render,
};
