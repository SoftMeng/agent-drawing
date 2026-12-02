import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoTile, renderIsoLabel } from './iso-kit.js';
import { familyOf } from '../theme/family.js';

/** 分层堆栈：等距台面自上而下分层，每层一个职责面。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layerH = Math.min(74, (ctx.area.height * 0.82) / items.length);
  const tileW = Math.min(300, ctx.area.width * 0.52);
  const cx = ctx.area.x + ctx.area.width * 0.4;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + ctx.area.height * 0.2 + layerH * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderIsoTile(cx, y, tileW, color, undefined),
      renderIsoLabel({ x: cx + tileW * 0.28, y: y + 22, text: item.label, font: options.font, anchor: 'start' }),
    );
    const note = item.description?.trim();
    if (note) {
      parts.push(renderIsoLabel({ x: cx + tileW * 0.28, y: y + 40, text: note, font: options.font, anchor: 'start' }));
    }
  });

  return parts.join('');
}

export const layerStackDefinition: ChartDefinition<'LayerStack'> = {
  type: 'LayerStack',
  name: '分层堆栈图',
  use: '架构分层、职责栈、技术栈总览',
  fields: 'items 自上而下排列，label 为层名、description 为层内要点',
  dataShape: 'items',
  render,
};
