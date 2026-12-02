import type { ChartContext, ChartDefinition } from './definition.js';
import { renderGauge } from './meter-kit.js';
import { familyOf } from '../theme/family.js';
import { SPACE } from '../design/tokens.js';

/** 油表：一排半圆表盘，指针随读数，两端 E / F。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const radius = Math.min(slot * 0.4, ctx.area.height * 0.3);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const cx = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5);
    const cy = ctx.area.y + ctx.area.height * 0.42;
    parts.push(
      renderGauge({
        cx,
        cy,
        radius,
        span: 180,
        ratio: Math.max(0, Math.min(1, (item.value ?? 0) / 100)),
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        label: item.label,
        minLabel: 'E',
        maxLabel: 'F',
      }),
    );
  });

  return parts.join('');
}

export const fuelGaugeDefinition: ChartDefinition<'FuelGauge'> = {
  type: 'FuelGauge',
  name: '油量表',
  use: '余量监测、资源水位、储罐存量',
  fields: 'items 的 label 为条目、value 为余量（0~100）',
  dataShape: 'items',
  render,
};
