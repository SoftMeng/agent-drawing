import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel, isoHeights } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 方块矩阵：行 × 列的等距方块，高度随数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rows = [...new Set(items.map((item) => item.group?.trim() || '行'))];
  const columns = [...new Set(items.map((item) => item.label.trim()))];
  const cellOf = new Map<string, { value: number; height: number }>();
  const { heights } = isoHeights(
    items.map((item) => item.value ?? 0),
    ctx.area.height * 0.34,
  );
  items.forEach((item, index) => {
    cellOf.set(`${item.group?.trim() || '行'}|${item.label.trim()}`, { value: item.value ?? 0, height: heights[index]! });
  });

  // 与等距地图同款撑满：方块投影宽随网格跨度走
  const span = rows.length + columns.length;
  const size = Math.min(
    (ctx.area.width * 0.8) / (span * 0.62),
    (ctx.area.height * 0.62) / (span * 0.36 + 1),
  );
  const originX = ctx.area.x + ctx.area.width * 0.44;
  const originY = ctx.area.y + ctx.area.height * 0.34;
  const parts: string[] = [ctx.title()];

  rows.forEach((row, rowIndex) => {
    columns.forEach((column, columnIndex) => {
      const cell = cellOf.get(`${row}|${column}`);
      const x = originX + (columnIndex - rowIndex) * size * 0.62;
      const y = originY + (columnIndex + rowIndex) * size * 0.36;
      if (!cell) {
        parts.push(renderIsoLabel({ x, y: y + 4, text: '—', font: options.font }));
        return;
      }
      parts.push(
        renderIsoColumn({ cx: x, cy: y, size: size * 0.86, height: cell.height, color: familyOf(ctx.color(rowIndex % 6)).accent }),
        renderIsoLabel({ x, y: y - cell.height - 10, text: `${cell.value}`, font: options.font }),
      );
    });
    parts.push(renderIsoLabel({ x: originX - (rowIndex + 1.7) * size * 0.62, y: originY + rowIndex * size * 0.36 + 4, text: row, font: options.font }));
  });

  columns.forEach((column, columnIndex) => {
    parts.push(
      renderIsoLabel({
        x: originX + columnIndex * size * 0.62,
        y: originY + (rows.length + columnIndex) * size * 0.36 + size * 0.7,
        text: column,
        font: options.font,
      }),
    );
  });

  return parts.join('');
}

export const cubeGridDefinition: ChartDefinition<'CubeGrid'> = {
  type: 'CubeGrid',
  name: '方块矩阵',
  use: '双维数值的立体网格、产线排产、人员矩阵',
  fields: 'items 的 group 为行、label 为列、value 为数值',
  dataShape: 'items',
  render,
};
