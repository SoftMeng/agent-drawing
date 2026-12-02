import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 症状热力图：症状 × 部位，严重度用色阶表达。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const symptoms = [...new Set(items.map((item) => item.group?.trim() || '症状'))];
  const parts = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, symptoms.length, 56), symptoms.length, parts.length, 108, 40);
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '症状'}|${item.label.trim()}`, item.value ?? 0);
  }

  const partsXml: string[] = [
    renderColumnLabels(parts, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(symptoms, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  symptoms.forEach((symptom, row) => {
    parts.forEach((part, column) => {
      const cell = cellRect(grid, row, column);
      const value = valueOf.get(`${symptom}|${part}`);
      if (value === undefined) {
        partsXml.push(
          renderSurface({
            path: shapePath('rect', cell.width - 4, cell.height - 4, options.seed + row + column, options.isHandDrawn, 4),
            x: cell.x + 2,
            y: cell.y + 2,
            fill: DIAGRAM.emptyCell,
            stroke: DIAGRAM.cardStroke,
            strokeWidth: 0.8,
          }),
        );
        return;
      }
      const fill = sequentialFill(ctx.color(2), value, 10);
      partsXml.push(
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

  return `${ctx.title()}<g>${partsXml.join('')}</g>`;
}

export const symptomsHeatmapDefinition: ChartDefinition<'SymptomsHeatmap'> = {
  type: 'SymptomsHeatmap',
  name: '症状热力图',
  use: '症状分布梳理、部位定位、随访对比',
  fields: 'items 的 group 为症状、label 为身体部位、value 为严重度（0~10）',
  dataShape: 'items',
  render,
};
