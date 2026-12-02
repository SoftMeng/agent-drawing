import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel, isoHeights } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 等距方块阵：数值方块沿等距网格铺开，柱高即数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const columns = Math.ceil(Math.sqrt(items.length * (ctx.area.width / ctx.area.height)));
  const rows = Math.ceil(items.length / columns);
  const cellW = ctx.area.width / columns;
  const size = Math.min(44, cellW * 0.56);
  const baseY = ctx.area.y + ctx.area.height * 0.62;
  const { heights } = isoHeights(
    items.map((item) => item.value ?? 0),
    ctx.area.height * 0.3,
  );
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const cx = ctx.area.x + cellW * (column + 0.5) + row * size * 0.5;
    const cy = baseY + row * size * 1.1;
    parts.push(
      renderIsoColumn({
        cx,
        cy,
        size,
        height: heights[index]!,
        color: familyOf(ctx.color(index % 6)).accent,
      }),
      renderIsoLabel({ x: cx, y: cy - heights[index]! - 10, text: `${item.value}`, font: options.font }),
      renderIsoLabel({ x: cx, y: cy + 20, text: item.label, font: options.font }),
    );
  });

  return parts.join('');
}

export const isoCubeDefinition: ChartDefinition<'IsoCube'> = {
  type: 'IsoCube',
  name: '等距方块阵',
  use: '多指标体量一览、库存或任务的立体排布',
  fields: 'items 的 label 为条目、value 为数值，方块高度随数值',
  dataShape: 'items',
  render,
};
