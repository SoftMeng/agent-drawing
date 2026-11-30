import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 时钟图：时段绕圆排布，长度是强度。
 * 一天、一周、一轮业务的节律。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 72);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const inner = frame.radius * 0.3;

  const parts: string[] = [
    ctx.title(),
    renderDonutSector({
      cx: frame.cx,
      cy: frame.cy,
      rOuter: inner,
      rInner: inner - 2,
      startAngle: -90,
      endAngle: 269.9,
      fill: theme.mutedColor,
      stroke: 'none',
      opacity: 0.3,
    }),
  ];

  items.forEach((item, index) => {
    const angle = -90 + step * index;
    const length = inner + (frame.radius - inner) * (item.value! / (max || 1));
    const color = ctx.color(index % 6);

    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: length,
        rInner: inner,
        startAngle: angle + step * 0.08,
        endAngle: angle + step * 0.92,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.92,
      }),
    );

    const label = polarPoint(frame, frame.radius + 16, angle + step / 2);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 60, FONT.archItem)],
        x: label.x,
        y: label.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 500,
      }),
    );
  });

  return parts.join('');
}

export const clockChartDefinition: ChartDefinition<'ClockChart'> = {
  type: 'ClockChart',
  name: '时钟图',
  use: '时段节律、轮班分布、周期强度',
  fields: 'items 的 label 为时段、value 为强度',
  dataShape: 'items',
  render,
};
