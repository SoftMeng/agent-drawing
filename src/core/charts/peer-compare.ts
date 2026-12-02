import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

interface Student {
  name: string;
  total: number;
  scores: { subject: string; score: number }[];
}

/** 同伴对比：按总分排名的排行条，条内按科目分段。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const subjects = [...new Set(items.map((item) => item.label.trim()))];
  const byStudent = new Map<string, Student>();
  for (const item of items) {
    const name = item.group?.trim() || '学生';
    const student = byStudent.get(name) ?? { name, total: 0, scores: [] };
    student.scores.push({ subject: item.label.trim(), score: item.value ?? 0 });
    student.total += item.value ?? 0;
    byStudent.set(name, student);
  }
  const students = [...byStudent.values()].sort((a, b) => b.total - a.total);
  const maxTotal = Math.max(...students.map((student) => student.total), 1);
  const colorOf = (subject: string) => familyOf(ctx.color(subjects.indexOf(subject) % 6)).accent;

  const nameW = 108;
  const totalW = 96;
  const plot = {
    x: ctx.area.x + nameW,
    y: ctx.area.y + 30,
    width: ctx.area.width - nameW - totalW,
    height: ctx.area.height - 44,
  };
  const rowH = Math.min(56, plot.height / students.length);
  const barH = Math.min(22, rowH * 0.42);
  const parts: string[] = [ctx.title()];

  students.forEach((student, index) => {
    const y = plot.y + rowH * index;
    const usable = plot.width * (student.total / maxTotal) - SPACE.md * (student.scores.length - 1);
    let cursor = plot.x;

    parts.push(
      renderTextBlock({
        lines: [truncateText(student.name, nameW - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: y + barH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${student.total} 分`],
        x: ctx.area.x + ctx.area.width,
        y: y + barH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );

    student.scores.forEach((entry) => {
      const width = (usable * entry.score) / Math.max(1, student.total);
      parts.push(
        renderSurface({
          path: shapePath('rect', width, barH, options.seed + index, options.isHandDrawn, 4),
          x: cursor,
          y: y + (rowH - barH) / 2,
          fill: colorOf(entry.subject),
        }),
      );
      if (width > 56) {
        parts.push(
          renderTextBlock({
            lines: [`${entry.score}`],
            x: cursor + width / 2,
            y: y + (rowH - barH) / 2 + barH / 2 + FONT.archItemMin * 0.35,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: ctx.ink(colorOf(entry.subject)),
            anchor: 'middle',
          }),
        );
      }
      cursor += width + SPACE.md;
    });
  });

  subjects.forEach((subject, index) => {
    const x = ctx.area.x + index * 96;
    parts.push(
      renderDot({ cx: x + 5, cy: ctx.area.y + 10, r: 5, fill: colorOf(subject) }),
      renderTextBlock({
        lines: [subject],
        x: x + 16,
        y: ctx.area.y + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const peerCompareDefinition: ChartDefinition<'PeerCompare'> = {
  type: 'PeerCompare',
  name: '同伴对比图',
  use: '班级排名、小组对比、学习成果展示',
  fields: 'items 的 group 为学生、label 为科目、value 为分数；按总分降序排名',
  dataShape: 'items',
  render,
};
