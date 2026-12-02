import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine, renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { columnRange } from './mv-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 字形图：每个样本一枚星形字形，辐条长度 = 各维度取值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const table = data.tableData;
  if (!table || table.headers.length < 3 || table.rows.length === 0) return '';

  const ranges = table.headers.map((_, column) => columnRange(table.rows, column));
  const xRange = ranges[0]!;
  const yRange = ranges[1]!;
  const glyphSize = 44;
  // 点位内缩一个字形半径，辐条才不会越出内容区
  const plot = {
    x: ctx.area.x + 60 + glyphSize,
    y: ctx.area.y + 40 + glyphSize,
    width: ctx.area.width - 120 - glyphSize * 2,
    height: ctx.area.height - 90 - glyphSize * 2,
  };
  const parts: string[] = [];

  table.rows.forEach((row, index) => {
    const xSpan = xRange.max - xRange.min || 1;
    const ySpan = yRange.max - yRange.min || 1;
    const cx = plot.x + ((Number(row[0]) - xRange.min) / xSpan) * plot.width;
    const cy = plot.y + plot.height - ((Number(row[1]) - yRange.min) / ySpan) * plot.height;
    const color = ctx.color(index % 6);

    const tips: { x: number; y: number }[] = [];
    for (let k = 2; k < row.length; k += 1) {
      const range = ranges[k]!;
      const span = range.max - range.min || 1;
      const ratio = Math.max(0.15, Math.min(1, (Number(row[k]) - range.min) / span));
      const angle = ((k - 2) / Math.max(1, row.length - 2)) * Math.PI * 2 - Math.PI / 2;
      const tip = { x: cx + Math.cos(angle) * glyphSize * ratio, y: cy + Math.sin(angle) * glyphSize * ratio };
      tips.push(tip);
      parts.push(
        renderLine({ x1: cx, y1: cy, x2: tip.x, y2: tip.y, color, strokeWidth: 1.6, opacity: 0.85 }),
      );
    }
    if (tips.length > 2) {
      parts.push(
        renderPolyline([...tips, tips[0]!], {
          color,
          strokeWidth: 1.2,
          handDrawn: options.isHandDrawn,
          seed: options.seed + index,
          opacity: 0.5,
        }),
      );
    }
    parts.push(renderDot({ cx, cy, r: 2.6, fill: color }));
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const glyphPlotDefinition: ChartDefinition<'GlyphPlot'> = {
  type: 'GlyphPlot',
  name: '字形图',
  use: '多变量点阵、星形编码、相似样本聚类',
  fields: 'tableData 前两列为位置（x / y），其余列为辐条取值',
  dataShape: 'table',
  render,
};
