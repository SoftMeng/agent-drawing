import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel, isoHeights, isoRow } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 等距柱状图：数据柱立在等距地面上，柱高即数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const values = items.map((item) => item.value ?? 0);
  const { heights } = isoHeights(values, ctx.area.height * 0.5);
  const { origins, size } = isoRow(ctx.area, items.length, 44);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    const origin = origins[index]!;
    parts.push(
      renderIsoColumn({ cx: origin.x, cy: origin.y, size, height: heights[index]!, color }),
      renderIsoLabel({ x: origin.x, y: origin.y + 18, text: `${values[index]}`, font: options.font }),
      renderIsoLabel({ x: origin.x, y: origin.y + 34, text: item.label, font: options.font }),
    );
  });

  return parts.join('');
}

export const isometricBarDefinition: ChartDefinition<'IsometricBar'> = {
  type: 'IsometricBar',
  name: '等距柱状图',
  use: '数据量对比的立体呈现、汇报封面图、活动视觉',
  fields: 'items 的 label 为类目、value 为数值，柱高随数值',
  dataShape: 'items',
  render,
};
