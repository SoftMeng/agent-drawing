import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 间距阶：每行以实际宽度的色条演示间距值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * (index + 0.5);
    const color = familyOf(ctx.color(index % 6)).accent;
    const width = Math.max(6, ((item.value ?? 0) / max) * (ctx.area.width - 260));

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 170, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', width, 14, options.seed + index, options.isHandDrawn, 4),
        x: ctx.area.x + 180,
        y: y - 7,
        fill: color,
        opacity: 0.85,
      }),
      renderTextBlock({
        lines: [`${item.value}px`],
        x: ctx.area.x + 180 + width + SPACE.sm,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const spacingScaleDefinition: ChartDefinition<'SpacingScale'> = {
  type: 'SpacingScale',
  name: '间距阶图',
  use: '间距规范、留白体系、设计系统交付',
  fields: 'items 的 label 为间距名、value 为间距（px）',
  dataShape: 'items',
  render,
};
