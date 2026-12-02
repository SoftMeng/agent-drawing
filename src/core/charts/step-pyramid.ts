import type { ChartContext, ChartDefinition } from './definition.js';
import { renderIsoColumn, renderIsoLabel } from './iso-kit.js';
import { familyOf } from '../theme/family.js';
import { SPACE } from '../design/tokens.js';

/** 层叠金字塔：等距层块自下而上收窄，层高按数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  // 自下而上堆叠：第一项为底层
  const layerH = Math.min(52, (ctx.area.height * 0.78) / items.length);
  const baseY = ctx.area.y + ctx.area.height * 0.86;
  const maxW = Math.min(320, ctx.area.width * 0.6);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const layer = items.length - index;
    const width = maxW * (layer / items.length);
    const cx = ctx.area.x + ctx.area.width * 0.44;
    const cy = baseY - layerH * index;
    parts.push(
      renderIsoColumn({
        cx,
        cy,
        size: width,
        height: layerH * 0.62,
        color: familyOf(ctx.color(index % 6)).accent,
      }),
      renderIsoLabel({
        x: cx + width / 2 + SPACE.lg,
        y: cy - layerH * 0.62 - 6,
        text: item.label,
        font: options.font,
        anchor: 'start',
      }),
    );
    const note = item.description?.trim();
    if (note) {
      parts.push(
        renderIsoLabel({
          x: cx + width / 2 + SPACE.lg,
          y: cy - layerH * 0.62 + 12,
          text: note,
          font: options.font,
          anchor: 'start',
        }),
      );
    }
  });
  return parts.join('');
}

export const stepPyramidDefinition: ChartDefinition<'StepPyramid'> = {
  type: 'StepPyramid',
  name: '层叠金字塔',
  use: '层级体量对比、组织层级、用户分层',
  fields: 'items 自底层向上排列，label 为层名、description 为说明',
  dataShape: 'items',
  render,
};
