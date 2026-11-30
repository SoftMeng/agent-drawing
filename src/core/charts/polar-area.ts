import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint, radialAreaValue } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 极区图：等角扇区，半径按平方根缩放，扇区面积与数值成正比。
 * 比玫瑰图更诚实 —— 面积即数值，眼睛不会骗自己。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 56);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const gap = Math.min(2.5, step * 0.08);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const start = -90 + step * index + gap;
    const end = -90 + step * (index + 1) - gap;
    const outer = radialAreaValue(item.value!, max, frame, 0.08);
    const color = ctx.color(index % 6);

    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: outer,
        rInner: frame.radius * 0.08,
        startAngle: start,
        endAngle: end,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
        opacity: 0.92,
      }),
    );

    const mid = (start + end) / 2;
    const label = polarPoint(frame, Math.max(frame.radius * 0.12, outer + 18), mid);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 130, FONT.archItem)],
        x: label.x,
        y: label.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: label.x,
        y: label.y + FONT.archItem * 0.34 + FONT.archItem * 1.2,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  return parts.join('');
}

export const polarAreaDefinition: ChartDefinition<'PolarArea'> = {
  type: 'PolarArea',
  name: '极区图',
  use: '构成占比、面积正比对比、极坐标构成',
  fields: 'items 的 label 为分类、value 为数值',
  dataShape: 'items',
  render,
};
