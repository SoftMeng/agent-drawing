import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { parallelAxes, axisPoints, renderMvAxes, columnRange } from './mv-kit.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 平行坐标图：每行一条折线，跨过全部维度轴。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length < 2 || table.rows.length === 0) return '';

  const ranges = table.headers.map((_, column) => columnRange(table.rows, column));
  const plot = {
    x: ctx.area.x + 40,
    y: ctx.area.y + 40,
    width: ctx.area.width - 80,
    height: ctx.area.height - 90,
  };
  const axes = parallelAxes(plot, table.headers, ranges.map((r) => r.min), ranges.map((r) => r.max));

  const parts: string[] = [
    renderMvAxes(axes, plot.y, plot.height, {
      font: options.font,
      ink: DIAGRAM.groupInk,
      line: DIAGRAM.connector,
    }),
  ];

  table.rows.forEach((row, index) => {
    const values = row.map((cell) => Number(cell));
    const points = axisPoints(axes, values, plot.y, plot.height);
    parts.push(
      renderPolyline(points, {
        color: ctx.color(index % 6),
        strokeWidth: 1.8,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.75,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const parallelCoordinatesDefinition: ChartDefinition<'ParallelCoordinates'> = {
  type: 'ParallelCoordinates',
  name: '平行坐标图',
  use: '多维对比、方案筛选、多指标权衡',
  fields: 'tableData 的 headers 为维度名，rows 为样本取值',
  dataShape: 'table',
  render,
};
