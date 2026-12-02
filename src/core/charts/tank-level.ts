import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 液罐液位：一排立式罐体，罐内液位与刻度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const tankWidth = Math.min(96, slot - SPACE.xl);
  const tankHeight = ctx.area.height * 0.62;
  const baseY = ctx.area.y + ctx.area.height * 0.78;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const x = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5) - tankWidth / 2;
    const y = baseY - tankHeight;
    const color = familyOf(ctx.color(index % 6)).accent;
    const fillHeight = Math.max(6, (tankHeight - 12) * ratio);

    parts.push(
      renderSurface({
        path: shapePath('rect', tankWidth, tankHeight, options.seed + index, options.isHandDrawn, 16),
        x,
        y,
        fill: DIAGRAM.emptyCell,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.4,
      }),
      renderSurface({
        path: shapePath('rect', tankWidth - 12, fillHeight, options.seed + index + 1, options.isHandDrawn, 8),
        x: x + 6,
        y: y + tankHeight - 6 - fillHeight,
        fill: color,
        opacity: 0.85,
      }),
      renderTextBlock({
        lines: [`${Math.round(item.value ?? 0)}%`],
        x: x + tankWidth / 2,
        y: y + tankHeight - 6 - fillHeight - 8,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [item.label],
        x: x + tankWidth / 2,
        y: baseY + 22,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );

    // 四分之一刻度线
    for (const tick of [0.25, 0.5, 0.75]) {
      const tickY = y + tankHeight - 6 - (tankHeight - 12) * tick;
      parts.push(
        renderLine({
          x1: x + 6,
          y1: tickY,
          x2: x + 16,
          y2: tickY,
          color: DIAGRAM.connector,
          strokeWidth: 1,
          opacity: 0.6,
        }),
      );
    }
  });

  return parts.join('');
}

export const tankLevelDefinition: ChartDefinition<'TankLevel'> = {
  type: 'TankLevel',
  name: '液罐液位图',
  use: '储罐存量、料仓余量、水池水位',
  fields: 'items 的 label 为罐体、value 为液位（0~100）',
  dataShape: 'items',
  render,
};
