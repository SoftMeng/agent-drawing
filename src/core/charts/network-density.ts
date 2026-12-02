import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 网络密度：各群体的密度条，附成员与边数注记。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(60, (ctx.area.height - SPACE.lg) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const density = Math.max(0, Math.min(100, item.value ?? 0));
    const members = item.secondary;
    const edges = item.duration;
    const notes = [
      members !== undefined ? `${members} 人` : '',
      edges !== undefined ? `${edges} 条关系` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    parts.push(
      renderScoreRow({
        box: { x: ctx.area.x, y: ctx.area.y + rowH * index, width: ctx.area.width, height: rowH },
        label: item.label,
        score: `${density}%`,
        ratio: density / 100,
        color: familyOf(ctx.color(index % 6)).accent,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
    if (notes) {
      parts.push(
        renderTextBlock({
          lines: [notes],
          x: ctx.area.x,
          y: ctx.area.y + rowH * index + rowH - 6,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
      );
    }
  });

  return parts.join('');
}

export const networkDensityDefinition: ChartDefinition<'NetworkDensity'> = {
  type: 'NetworkDensity',
  name: '网络密度图',
  use: '社群紧密程度对比、组织联结评估、社区活跃度',
  fields: 'items 的 label 为群体、value 为密度（0~100）、secondary 为成员数、duration 为关系数',
  dataShape: 'items',
  render,
};
