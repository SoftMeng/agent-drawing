import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLevelTube } from './meter-kit.js';
import { familyOf } from '../theme/family.js';
import { SPACE } from '../design/tokens.js';

/** 温度计：一排温度计，液柱随读数升降。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const tubeHeight = ctx.area.height * 0.66;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const x = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5) - slot / 2;
    parts.push(
      renderLevelTube({
        box: { x, y: ctx.area.y + 34, width: slot - SPACE.lg, height: tubeHeight },
        ratio,
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        reading: `${item.value}`,
        label: item.label,
        bulb: true,
      }),
    );
  });

  return parts.join('');
}

export const thermometerDefinition: ChartDefinition<'Thermometer'> = {
  type: 'Thermometer',
  name: '温度计图',
  use: '目标达成度、募捐进度、KPI 水位对比',
  fields: 'items 的 label 为条目、value 为读数（0~100）',
  dataShape: 'items',
  render,
};
