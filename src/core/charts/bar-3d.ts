import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel, isoHeights } from './iso-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 三维柱状图：类目沿横轴、系列沿纵深排布。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const categories = [...new Set(items.map((item) => item.label.trim()))];
  const series = [...new Set(items.map((item) => item.group?.trim() || '系列'))];
  const cellOf = new Map<string, { value: number; height: number }>();
  const { heights } = isoHeights(
    items.map((item) => item.value ?? 0),
    ctx.area.height * 0.52,
  );
  items.forEach((item, index) => {
    cellOf.set(`${item.group?.trim() || '系列'}|${item.label.trim()}`, { value: item.value ?? 0, height: heights[index]! });
  });

  const stepX = ctx.area.width / categories.length;
  const size = Math.min(40, (stepX * 0.62) / series.length);
  const baseY = ctx.area.y + ctx.area.height * 0.74;
  const parts: string[] = [ctx.title()];

  categories.forEach((category, categoryIndex) => {
    const cx = ctx.area.x + stepX * (categoryIndex + 0.5);
    series.forEach((name, seriesIndex) => {
      const cell = cellOf.get(`${name}|${category}`);
      if (!cell) return;
      parts.push(
        renderIsoColumn({
          cx: cx + (seriesIndex - (series.length - 1) / 2) * size,
          cy: baseY - seriesIndex * size * 0.5,
          size,
          height: cell.height,
          color: familyOf(ctx.color(seriesIndex % 6)).accent,
        }),
        renderIsoLabel({ x: cx + (seriesIndex - (series.length - 1) / 2) * size, y: baseY - seriesIndex * size * 0.5 - cell.height - 10, text: `${cell.value}`, font: options.font }),
      );
    });
    parts.push(renderIsoLabel({ x: cx, y: baseY + 22, text: category, font: options.font }));
  });

  series.forEach((name, seriesIndex) => {
    parts.push(
      renderIsoLabel({
        x: ctx.area.x + 10 + seriesIndex * 78,
        y: ctx.area.y + 16,
        text: name,
        font: options.font,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const bar3dDefinition: ChartDefinition<'Bar3D'> = {
  type: 'Bar3D',
  name: '三维柱状图',
  use: '双维度对比的立体呈现、经营汇报、量级对比',
  fields: 'items 的 group 为系列、label 为类目、value 为数值',
  dataShape: 'items',
  render,
};
