import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 订单满足率：各 SKU 满足率对目标刻度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(56, (ctx.area.height - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const rate = Math.max(0, Math.min(100, item.value ?? 0));
    const target = item.secondary;
    parts.push(
      renderScoreRow({
        box: { x: ctx.area.x, y: ctx.area.y + rowH * index, width: ctx.area.width, height: rowH },
        label: item.label,
        score: target !== undefined ? `${rate}% / 目标 ${Math.round(target)}%` : `${rate}%`,
        ratio: rate / 100,
        target: target !== undefined ? target / 100 : undefined,
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
  });

  return parts.join('');
}

export const fillRateChartDefinition: ChartDefinition<'FillRateChart'> = {
  type: 'FillRateChart',
  name: '订单满足率图',
  use: '履约质量巡检、缺货影响评估、服务水位追踪',
  fields: 'items 的 label 为 SKU 或订单组、value 为满足率（0~100）、secondary 为目标（0~100）',
  dataShape: 'items',
  render,
};
