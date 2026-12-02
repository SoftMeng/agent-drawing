import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoTile, renderIsoLabel } from './iso-kit.js';
import { sequentialFill } from './matrix-kit.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 等距地图：行列网格的瓦片热力，色阶即数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rows = [...new Set(items.map((item) => item.group?.trim() || '行'))];
  const columns = [...new Set(items.map((item) => item.label.trim()))];
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '行'}|${item.label.trim()}`, item.value ?? 0);
  }
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);

  // 等距网格整体占满内容区：横向跨度 (行+列)*0.87，纵向 (行+列)*0.5
  const span = rows.length + columns.length;
  const tile = Math.min(
    (ctx.area.width * 0.86) / (span * 0.87),
    (ctx.area.height * 0.72) / (span * 0.5),
  );
  const originX = ctx.area.x + ctx.area.width * 0.46;
  const originY = ctx.area.y + ctx.area.height * 0.24;
  const parts: string[] = [ctx.title()];

  rows.forEach((row, rowIndex) => {
    columns.forEach((column, columnIndex) => {
      const value = valueOf.get(`${row}|${column}`);
      const x = originX + (columnIndex - rowIndex) * tile * 0.87;
      const y = originY + (columnIndex + rowIndex) * tile * 0.5;
      const fill = value === undefined ? DIAGRAM.emptyCell : sequentialFill(ctx.color(0), value, max);
      parts.push(renderIsoTile(x, y, tile * 0.94, fill, DIAGRAM.cardFill));
      if (value !== undefined) {
        parts.push(renderIsoLabel({ x, y: y + 4, text: `${value}`, font: options.font }));
      }
    });
    parts.push(
      renderIsoLabel({ x: originX - (rowIndex + 1.6) * tile * 0.87, y: originY + rowIndex * tile * 0.5 + 4, text: row, font: options.font }),
    );
  });

  columns.forEach((column, columnIndex) => {
    parts.push(
      renderIsoLabel({
        x: originX + columnIndex * tile * 0.87,
        y: originY + (rows.length + columnIndex) * tile * 0.5 + tile * 0.55,
        text: column,
        font: options.font,
      }),
    );
  });
  return parts.join('');
}

export const isoMapDefinition: ChartDefinition<'IsoMap'> = {
  type: 'IsoMap',
  name: '等距地图',
  use: '区域网格热力、门店矩阵、场地分区',
  fields: 'items 的 group 为行、label 为列、value 为数值；未给值的格子按空格处理',
  dataShape: 'items',
  render,
};
