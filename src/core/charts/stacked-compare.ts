import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 堆叠对比：每行一根 100% 构成条，段色随构成项。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rows = [...new Set(items.map((item) => item.group?.trim() || '未分组'))];
  const segments = [...new Set(items.map((item) => item.label.trim()))];
  const colorOf = (segment: string) => familyOf(ctx.color(segments.indexOf(segment) % 6)).accent;
  const rowH = Math.min(60, (ctx.area.height - 56 - SPACE.lg) / rows.length);
  const barX = ctx.area.x + 150;
  const barW = ctx.area.width - 150 - 90;
  const parts: string[] = [ctx.title()];

  rows.forEach((row, index) => {
    const members = items.filter((item) => (item.group?.trim() || '未分组') === row);
    const total = members.reduce((sum, member) => sum + (member.value ?? 0), 0) || 1;
    const y = ctx.area.y + 40 + rowH * index;
    const barHeight = Math.min(28, rowH * 0.46);
    let cursor = barX;

    parts.push(
      renderTextBlock({
        lines: [truncateText(row, 140, FONT.archItem)],
        x: ctx.area.x,
        y: y + barHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    members.forEach((member) => {
      const width = barW * ((member.value ?? 0) / total);
      const color = colorOf(member.label.trim());
      parts.push(
        renderSurface({
          path: shapePath('rect', Math.max(2, width - 2), barHeight, options.seed + index, options.isHandDrawn, 4),
          x: cursor,
          y,
          fill: color,
        }),
      );
      if (width > 52) {
        parts.push(
          renderTextBlock({
            lines: [`${Math.round(((member.value ?? 0) / total) * 100)}%`],
            x: cursor + width / 2,
            y: y + barHeight / 2 + FONT.archItemMin * 0.35,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: ctx.ink(color),
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
      cursor += width;
    });

    parts.push(
      renderTextBlock({
        lines: [`${total}`],
        x: ctx.area.x + ctx.area.width,
        y: y + barHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  segments.forEach((segment, index) => {
    const x = ctx.area.x + index * 96;
    parts.push(
      renderDot({ cx: x + 5, cy: ctx.area.y + 16, r: 5, fill: colorOf(segment) }),
      renderTextBlock({
        lines: [segment],
        x: x + 16,
        y: ctx.area.y + 20,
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

export const stackedCompareDefinition: ChartDefinition<'StackedCompare'> = {
  type: 'StackedCompare',
  name: '堆叠对比条',
  use: '构成对比、组合结构、预算分配核对',
  fields: 'items 的 group 为比较行、label 为构成项、value 为数值',
  dataShape: 'items',
  render,
};
