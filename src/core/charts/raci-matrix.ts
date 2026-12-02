import type { ChartContext, ChartDefinition } from './definition.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { boundedArea } from './process-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** RACI 字母 → 角色强度：执行与负责最重，参与与知会很轻。 */
const WEIGHT: Record<string, number> = { A: 1, R: 0.85, C: 0.5, I: 0.3 };

/** RACI 矩阵：任务行 × 角色列，格子是责任字母。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const tasks = [...new Set(items.map((item) => item.label.trim()))];
  const roles = [...new Set(items.map((item) => item.group?.trim() || '未指定'))];
  const grid = gridGeometry(boundedArea(ctx.area, tasks.length * 76), tasks.length, roles.length, 150, 40);

  const letterOf = new Map<string, string>();
  for (const item of items) {
    letterOf.set(`${item.label.trim()}|${item.group?.trim() || '未指定'}`, (item.description ?? '').trim().toUpperCase());
  }

  const parts: string[] = [
    renderColumnLabels(roles, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archGroupTitle }),
    renderRowLabels(tasks, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  tasks.forEach((task, row) => {
    roles.forEach((role, column) => {
      const letter = letterOf.get(`${task}|${role}`);
      if (!letter) return;
      const cell = inset(cellRect(grid, row, column));
      const weight = WEIGHT[letter] ?? 0.4;
      const accent = ctx.color(letter === 'A' ? 0 : 1);
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width, cell.height, options.seed + row + column, options.isHandDrawn, 6),
          x: cell.x,
          y: cell.y,
          fill: DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [letter],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: weight >= 0.8 ? familyOf(accent).accent : DIAGRAM.cardDescInk,
          anchor: 'middle',
          weight: 700,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

function inset(box: { x: number; y: number; width: number; height: number }) {
  return {
    x: box.x + 4,
    y: box.y + 4,
    width: Math.max(0, box.width - 8),
    height: Math.max(0, box.height - 8),
  };
}

export const raciMatrixDefinition: ChartDefinition<'RaciMatrix'> = {
  type: 'RaciMatrix',
  name: 'RACI 矩阵',
  use: '职责分工、责任矩阵、项目干系人',
  fields: 'items 的 label 为任务、group 为角色、description 为 R/A/C/I 字母',
  dataShape: 'items',
  render,
};
