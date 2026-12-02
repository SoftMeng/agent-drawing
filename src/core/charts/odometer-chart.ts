import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 里程表：翻牌数字读数，一排仪表各显其值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const digits = Math.max(...items.map((item) => `${Math.round(item.value ?? 0)}`.length));
  const cellW = Math.min(34, (slot - SPACE.lg) / digits - 4);
  const cellH = cellW * 1.4;
  const baseY = ctx.area.y + ctx.area.height * 0.44;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const text = `${Math.round(item.value ?? 0)}`.padStart(digits, '0');
    const color = familyOf(ctx.color(index % 6)).accent;
    const startX = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5) - (digits * (cellW + 4)) / 2;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, slot - SPACE.sm, FONT.archItem)],
        x: startX + (digits * (cellW + 4)) / 2,
        y: baseY + cellH + 30,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );

    for (let digit = 0; digit < digits; digit += 1) {
      const x = startX + digit * (cellW + 4);
      parts.push(
        renderSurface({
          path: shapePath('rect', cellW, cellH, options.seed + index * 10 + digit, options.isHandDrawn, 6),
          x,
          y: baseY,
          fill: DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [text[digit]!],
          x: x + cellW / 2,
          y: baseY + cellH * 0.62,
          fontSize: FONT.nodeLabelLarge,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: color,
          anchor: 'middle',
          weight: 700,
        }),
      );
    }
  });

  return parts.join('');
}

export const odometerChartDefinition: ChartDefinition<'OdometerChart'> = {
  type: 'OdometerChart',
  name: '里程表',
  use: '累计读数展示、访问量翻牌、积分计数',
  fields: 'items 的 label 为条目、value 为累计读数',
  dataShape: 'items',
  render,
};
