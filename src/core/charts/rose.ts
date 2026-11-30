import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { ringFrame } from './ring-kit.js';
import { FONT } from '../design/tokens.js';

/** 南丁格尔玫瑰图：扇区半径随数值变化，比较面积而非角度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => (typeof item.value === 'number' ? item.value : 0));
  const maxValue = Math.max(...values, 0) || 1;
  const frame = ringFrame(ctx.area, items.length, { padding: 24 });

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const sector = frame.sectors[index]!;
    const ratio = Math.sqrt(Math.max(0, values[index]!) / maxValue);
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: frame.rOuter * (0.25 + 0.75 * ratio),
        rInner: 0,
        startAngle: sector.start,
        endAngle: sector.end,
        fill: ctx.color(index % 5),
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );

    const angle = ((sector.start + sector.end) / 2) * (Math.PI / 180);
    const r = frame.rOuter * (0.25 + 0.75 * ratio) + FONT.axisLabel * 1.6;
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: frame.cx + Math.cos(angle) * r,
        y: frame.cy + Math.sin(angle) * r + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const roseDefinition: ChartDefinition<'Rose'> = {
  type: 'Rose',
  name: '玫瑰图',
  use: '数量级差异明显的分类构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
