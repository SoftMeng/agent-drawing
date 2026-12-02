import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { columnRange } from './mv-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 散点矩阵：维度两两配对，每格一个散点图，对角线是维度名。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length < 2 || table.rows.length === 0) return '';

  const dimensions = table.headers.length;
  const area = gridArea(ctx.area, dimensions, 190);
  const cell = Math.min(area.width, area.height) / dimensions;
  const originX = area.x + (area.width - cell * dimensions) / 2;
  const originY = area.y + (area.height - cell * dimensions) / 2;
  const ranges = table.headers.map((_, column) => columnRange(table.rows, column));
  const pad = 18;
  const parts: string[] = [];

  // 格框
  for (let r = 0; r < dimensions; r += 1) {
    for (let c = 0; c < dimensions; c += 1) {
      parts.push(
        renderSurface({
          path: shapePath('rect', cell, cell, options.seed + r + c, options.isHandDrawn, 0),
          x: originX + c * cell,
          y: originY + r * cell,
          fill: 'none',
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1,
        }),
      );
    }
  }

  // 散点：行 = y 维度，列 = x 维度
  table.rows.forEach((row, rowIndex) => {
    for (let r = 0; r < dimensions; r += 1) {
      for (let c = 0; c < dimensions; c += 1) {
        const xRange = ranges[c]!;
        const yRange = ranges[r]!;
        const xSpan = xRange.max - xRange.min || 1;
        const ySpan = yRange.max - yRange.min || 1;
        const x = originX + c * cell + pad + ((Number(row[c]) - xRange.min) / xSpan) * (cell - pad * 2);
        const y = originY + r * cell + cell - pad - ((Number(row[r]) - yRange.min) / ySpan) * (cell - pad * 2);
        parts.push(
          renderDot({
            cx: x,
            cy: y,
            r: 4,
            fill: ctx.color(rowIndex % 6),
            opacity: 0.72,
          }),
        );
      }
    }
  });

  // 对角线：维度名
  table.headers.forEach((header, index) => {
    parts.push(
      renderTextBlock({
        lines: [header],
        x: originX + cell * index + cell / 2,
        y: originY + cell * index + cell / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const scatterMatrixDefinition: ChartDefinition<'ScatterMatrix'> = {
  type: 'ScatterMatrix',
  name: '散点矩阵',
  use: '多变量相关性、异常样本、维度组合观察',
  fields: 'tableData 的 headers 为变量名，rows 为样本取值',
  dataShape: 'table',
  render,
};
