import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 负载条：组件负载对容量上限的刻度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && (item.secondary ?? 0) > 0,
  );
  if (items.length === 0) return '';

  const rowH = Math.min(56, (ctx.area.height - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const load = item.value ?? 0;
    const capacity = item.secondary ?? 100;
    const over = load > capacity;
    parts.push(
      renderScoreRow({
        box: { x: ctx.area.x, y: ctx.area.y + rowH * index, width: ctx.area.width, height: rowH },
        label: item.label,
        score: `${load} / ${capacity}`,
        ratio: Math.min(1, load / capacity),
        target: 1,
        color: over ? options.theme.dangerColor : familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
  });

  return parts.join('');
}

export const loadBarDefinition: ChartDefinition<'LoadBar'> = {
  type: 'LoadBar',
  name: '负载条形图',
  use: '服务负载核对、超载预警、配额使用',
  fields: 'items 的 label 为组件、value 为当前负载、secondary 为容量上限',
  dataShape: 'items',
  render,
};
