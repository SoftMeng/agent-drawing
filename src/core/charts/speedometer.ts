import type { ChartContext, ChartDefinition } from './definition.js';
import { renderGauge } from './meter-kit.js';
import { familyOf } from '../theme/family.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';


/** 速度表：一排 270° 表盘，读数带量程上限。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const radius = Math.min(slot * 0.36, ctx.area.height * 0.32);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const max = item.secondary ?? 100;
    const cx = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5);
    const cy = ctx.area.y + ctx.area.height * 0.46;
    parts.push(
      renderGauge({
        cx,
        cy,
        radius,
        span: 270,
        ratio: Math.max(0, Math.min(1, (item.value ?? 0) / max)),
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        label: `${item.value}`,
        minLabel: '0',
        maxLabel: `${max}`,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: cx,
        y: cy + radius * 0.62 + 24,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const speedometerDefinition: ChartDefinition<'Speedometer'> = {
  type: 'Speedometer',
  name: '速度表',
  use: '实时速率监控、吞吐水位、性能读数',
  fields: 'items 的 label 为条目、value 为读数、secondary 为量程上限',
  dataShape: 'items',
  render,
};
