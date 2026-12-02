import type { ChartContext, ChartDefinition } from './definition.js';
import { renderArc } from '../primitives/connector.js';
import { renderGauge, gaugePoint } from './meter-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 压力表：半圆表盘带三段色带，指针落在对应区间。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const radius = Math.min(slot * 0.4, ctx.area.height * 0.3);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const cx = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5);
    const cy = ctx.area.y + ctx.area.height * 0.42;
    const color = familyOf(ctx.color(index % 6)).accent;
    // 三段色带：0-60 安全区、60-85 警戒区、85-100 危险区
    const bands: { from: number; to: number; color: string }[] = [
      { from: -90, to: -90 + 180 * 0.6, color: familyOf(ctx.color(3)).accent },
      { from: -90 + 180 * 0.6, to: -90 + 180 * 0.85, color: familyOf(ctx.color(0)).accent },
      { from: -90 + 180 * 0.85, to: 90, color: options.theme.dangerColor },
    ];
    for (const band of bands) {
      parts.push(
        renderArc({
          cx,
          cy,
          rx: radius,
          ry: radius,
          startAngle: band.from,
          endAngle: band.to,
          color: band.color,
          strokeWidth: 8,
          opacity: 0.35,
        }),
      );
    }

    parts.push(
      renderGauge({ cx, cy, radius: radius - 12, span: 180, ratio, color, font: options.font, label: `${item.label} ${item.value}` }),
    );
  });

  return parts.join('');
}

export const pressureGaugeDefinition: ChartDefinition<'PressureGauge'> = {
  type: 'PressureGauge',
  name: '压力表',
  use: '负载压力监测、风险区间读数、系统水位',
  fields: 'items 的 label 为条目、value 为压力（0~100，60 以上进入警戒）',
  dataShape: 'items',
  render,
};
