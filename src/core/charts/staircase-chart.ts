import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 阶梯图：一串升高的台阶，每级一个条目。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const stepW = Math.min(120, ctx.area.width / items.length);
  const rise = Math.min(64, (ctx.area.height * 0.6) / items.length);
  const baseY = ctx.area.y + ctx.area.height * 0.78;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const cx = ctx.area.x + stepW * (index + 0.5);
    const cy = baseY - rise * index;
    parts.push(
      renderIsoColumn({
        cx,
        cy,
        size: Math.min(64, stepW * 0.7),
        height: rise * 0.85,
        color: familyOf(ctx.color(index % 6)).accent,
      }),
      renderIsoLabel({ x: cx, y: cy - rise * 0.85 - 12, text: `${index + 1}`, font: options.font }),
      renderIsoLabel({ x: cx, y: cy + 22, text: item.label, font: options.font }),
    );
    const note = item.description?.trim();
    if (note) {
      parts.push(renderIsoLabel({ x: cx, y: cy + 38, text: note, font: options.font }));
    }
  });

  return parts.join('');
}

export const staircaseChartDefinition: ChartDefinition<'StaircaseChart'> = {
  type: 'StaircaseChart',
  name: '阶梯图',
  use: '阶段递进、能力进阶、流程升级',
  fields: 'items 按台阶顺序排列，label 为阶段名、description 为说明',
  dataShape: 'items',
  render,
};
