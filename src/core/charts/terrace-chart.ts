import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoTile, renderIsoLabel } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 梯田图：逐级下降的台面，面积随数值收窄。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const levelH = Math.min(64, (ctx.area.height * 0.72) / items.length);
  const baseY = ctx.area.y + ctx.area.height * 0.24;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const width = Math.max(120, ctx.area.width * 0.56 * (1 - index / (items.length + 1)));
    const x = ctx.area.x + ctx.area.width * 0.42;
    const y = baseY + levelH * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    const yScale = levelH / (width / 2.4);
    parts.push(
      renderIsoTile(x, y, width, color, undefined, Math.min(1, yScale)),
      renderIsoLabel({ x: x + width * 0.22, y: y + 4, text: item.label, font: options.font, anchor: 'start' }),
    );
    const note = item.description?.trim();
    if (note) {
      parts.push(renderIsoLabel({ x: x + width * 0.22, y: y + 20, text: note, font: options.font, anchor: 'start' }));
    }
  });

  return parts.join('');
}

export const terraceChartDefinition: ChartDefinition<'TerraceChart'> = {
  type: 'TerraceChart',
  name: '梯田图',
  use: '逐级递减的层次展示、漏斗分层、坡地规划',
  fields: 'items 自上而下排列，label 为层名、description 为说明',
  dataShape: 'items',
  render,
};
