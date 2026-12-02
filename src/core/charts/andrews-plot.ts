import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 安德鲁斯曲线：把一行多维取值折成一条波形，同形即相似。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length < 2 || table.rows.length === 0) return '';

  const plot = {
    x: ctx.area.x,
    y: ctx.area.y + 20,
    width: ctx.area.width,
    height: ctx.area.height - 60,
  };
  const steps = 120;
  const parts: string[] = [];

  // 先算原始波形，再按全局振幅归一（否则高量级维度会冲出绘图区）
  const waves = table.rows.map((row) => {
    const values = row.map((cell) => Number(cell) || 0);
    const points: number[] = [];
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      let y = 0;
      values.forEach((value, k) => {
        y += value * Math.cos(2 * Math.PI * (k + 1) * t);
      });
      points.push(y);
    }
    return points;
  });
  const amplitude = Math.max(...waves.flat().map(Math.abs), 1);

  waves.forEach((wave, index) => {
    const points = wave.map((value, s) => ({
      x: plot.x + (s / steps) * plot.width,
      y: plot.y + plot.height / 2 - (value / amplitude) * (plot.height / 2),
    }));
    parts.push(
      renderPolyline(points, {
        color: ctx.color(index % 6),
        strokeWidth: 1.8,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.8,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const andrewsPlotDefinition: ChartDefinition<'AndrewsPlot'> = {
  type: 'AndrewsPlot',
  name: '安德鲁斯曲线图',
  use: '多维样本聚类、形状相似度、离群识别',
  fields: 'tableData 的 headers 为维度名，rows 为样本取值',
  dataShape: 'table',
  render,
};
