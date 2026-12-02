import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 圆角阶：每行一个方块的圆角演示。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(72, (ctx.area.height - SPACE.md) / items.length);
  const boxSize = Math.min(64, rowH * 0.72);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * (index + 0.5);
    const radius = Math.max(0, Math.min(boxSize / 2, item.value ?? 0));
    const color = familyOf(ctx.color(index % 6)).accent;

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
        path: shapePath('rect', boxSize, boxSize, options.seed + index, options.isHandDrawn, radius),
        x: ctx.area.x + 180,
        y: y - boxSize / 2,
        fill: color,
        opacity: 0.85,
      }),
      renderTextBlock({
        lines: [`${item.value}px`],
        x: ctx.area.x + 180 + boxSize + SPACE.md,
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

export const radiusScaleDefinition: ChartDefinition<'RadiusScale'> = {
  type: 'RadiusScale',
  name: '圆角阶图',
  use: '圆角规范、卡片体系、设计系统交付',
  fields: 'items 的 label 为圆角名、value 为圆角半径（px）',
  dataShape: 'items',
  render,
};
