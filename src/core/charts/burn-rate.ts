import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 消耗速率：月度净消耗向下条 + 三月移动平均线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const burns = items.map((item) => Math.max(0, -item.value!));
  const max = Math.max(...burns, 1);
  const headH = 36;
  const chartH = ctx.area.height - headH;
  const barTop = ctx.area.y + headH;
  const slot = ctx.area.width / items.length;
  const barWidth = Math.min(64, slot * 0.56);
  const average = burns.map((_, index) => {
    const window = burns.slice(Math.max(0, index - 2), index + 1);
    return window.reduce((sum, value) => sum + value, 0) / window.length;
  });
  const color = familyOf(ctx.color(4)).accent;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const height = chartH * (burns[index]! / max);
    const x = ctx.area.x + slot * index + (slot - barWidth) / 2;
    const y = barTop + chartH - height;
    parts.push(
      renderSurface({
        path: shapePath('rect', barWidth, Math.max(3, height), options.seed + index, options.isHandDrawn, 5),
        x,
        y,
        fill: color,
        opacity: 0.6,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, slot, FONT.axisLabel)],
        x: x + barWidth / 2,
        y: barTop + chartH + FONT.axisLabel * 1.3,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
    if (burns[index]! > 0) {
      parts.push(
        renderTextBlock({
          lines: [`${Math.round(burns[index]!).toLocaleString('zh-CN')}`],
          x: x + barWidth / 2,
          y: y - FONT.axisLabel * 0.5,
          fontSize: FONT.axisLabel,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
  });

  const points = average.map((value, index) => ({
    x: ctx.area.x + slot * index + slot / 2,
    y: barTop + chartH - chartH * (value / max),
  }));
  parts.push(
    renderPolyline(points, { color: familyOf(ctx.color(0)).accent, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed + 1 }),
    renderTextBlock({
      lines: [truncateText('三个月移动平均', 130, FONT.axisLabel)],
      x: ctx.area.x,
      y: barTop + FONT.axisLabel,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: familyOf(ctx.color(0)).accent,
      anchor: 'start',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const burnRateDefinition: ChartDefinition<'BurnRate'> = {
  type: 'BurnRate',
  name: '消耗速率图',
  use: '月度烧钱、支出节奏、成本收敛趋势',
  fields: 'items 的 label 为月份、value 为净消耗（负值，大小代表消耗量）',
  dataShape: 'items',
  render,
};
