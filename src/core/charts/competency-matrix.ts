import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { levelLabel } from './edu-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 能力矩阵：成员 × 技能，格子深浅随掌握档位。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const members = [...new Set(items.map((item) => item.group?.trim() || '成员'))];
  const skills = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, members.length, 56), members.length, skills.length, 110, 40);
  const levelOf = new Map<string, number>();
  for (const item of items) {
    levelOf.set(`${item.group?.trim() || '成员'}|${item.label.trim()}`, item.value ?? 0);
  }

  const parts: string[] = [
    renderColumnLabels(skills, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(members, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  members.forEach((member, row) => {
    skills.forEach((skill, column) => {
      const level = levelOf.get(`${member}|${skill}`);
      if (level === undefined) return;
      const cell = cellRect(grid, row, column);
      const fill = sequentialFill(ctx.color(0), level, 3);
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width - 4, cell.height - 4, options.seed + row + column, options.isHandDrawn, 6),
          x: cell.x + 2,
          y: cell.y + 2,
          fill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.8,
        }),
        renderTextBlock({
          lines: [levelLabel(level)],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(fill),
          anchor: 'middle',
          weight: 600,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const competencyMatrixDefinition: ChartDefinition<'CompetencyMatrix'> = {
  type: 'CompetencyMatrix',
  name: '能力矩阵',
  use: '团队能力盘点、培训需求定位、任务分派依据',
  fields: 'items 的 group 为成员、label 为技能、value 为掌握档位（1 了解 / 2 熟悉 / 3 精通）',
  dataShape: 'items',
  render,
};
