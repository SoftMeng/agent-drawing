import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 容量矩阵：团队 × 迭代的投入占比，超载标红。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const teams = [...new Set(items.map((item) => item.group?.trim() || '团队'))];
  const sprints = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, teams.length, 56), teams.length, sprints.length, 110, 40);
  const loadOf = new Map<string, number>();
  for (const item of items) {
    loadOf.set(`${item.group?.trim() || '团队'}|${item.label.trim()}`, item.value ?? 0);
  }
  const accent = familyOf(ctx.color(0)).accent;
  const fillOf = (load: number) => (load > 100 ? options.theme.dangerColor : tint(accent, 0.92 - Math.min(1, load / 100) * 0.8));

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(sprints, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(teams, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  teams.forEach((team, row) => {
    sprints.forEach((sprint, column) => {
      const load = loadOf.get(`${team}|${sprint}`);
      if (load === undefined) return;
      const cell = cellRect(grid, row, column);
      const fill = fillOf(load);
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
          lines: [`${Math.round(load)}%`],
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

  return parts.join('');
}

export const capacityMatrixDefinition: ChartDefinition<'CapacityMatrix'> = {
  type: 'CapacityMatrix',
  name: '容量矩阵',
  use: '团队投入占比、迭代负载、资源分配盘点',
  fields: 'items 的 group 为团队、label 为迭代或周期、value 为投入百分比（超 100 超载标红）',
  dataShape: 'items',
  render,
};
