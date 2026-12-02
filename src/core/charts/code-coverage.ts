import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 覆盖率热力：文件 × 模块的覆盖格。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const files = [...new Set(items.map((item) => item.group?.trim() || '文件'))];
  const modules = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, files.length, 52), files.length, modules.length, 120, 40);
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '文件'}|${item.label.trim()}`, item.value ?? 0);
  }
  const parts: string[] = [
    renderColumnLabels(modules, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(files, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  files.forEach((file, row) => {
    modules.forEach((module, column) => {
      const value = valueOf.get(`${file}|${module}`);
      if (value === undefined) return;
      const cell = cellRect(grid, row, column);
      const fill = sequentialFill(ctx.color(2), value, 100);
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width - 4, cell.height - 4, options.seed + row + column, options.isHandDrawn, 4),
          x: cell.x + 2,
          y: cell.y + 2,
          fill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.8,
        }),
        renderTextBlock({
          lines: [`${Math.round(value)}`],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: ctx.ink(fill),
          anchor: 'middle',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const codeCoverageDefinition: ChartDefinition<'CodeCoverage'> = {
  type: 'CodeCoverage',
  name: '代码覆盖率热力图',
  use: '测试覆盖盲区、模块覆盖差异、增量覆盖',
  fields: 'items 的 group 为文件、label 为模块、value 为覆盖率（0~100）',
  dataShape: 'items',
  render,
};
