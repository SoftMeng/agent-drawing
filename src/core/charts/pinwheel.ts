import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 风向标：每条弧从内圈转到外圈，长度随数值增长，弧心随序号旋转。
 * 像转起来的指针阵，长短一眼可比。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 72);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const inner = frame.radius * 0.18;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const angle = -90 + step * index;
    const length = inner + (frame.radius - inner) * (item.value! / (max || 1));
    const color = ctx.color(index % 6);

    // 叶片从内侧起步、向外扭转，形成风车旋转感
    const bladeInner = inner + (frame.radius - inner) * 0.05 * index;
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: length,
        rInner: bladeInner,
        startAngle: angle - step * 0.34,
        endAngle: angle + step * 0.16,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.92,
      }),
    );

    const label = polarPoint(frame, frame.radius + 18, angle);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 100, FONT.archItem)],
        x: label.x,
        y: label.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderDot({
      cx: frame.cx,
      cy: frame.cy,
      r: inner * 0.55,
      fill: theme.backgroundColor,
      stroke: theme.mutedColor,
      strokeWidth: 1.4,
    }),
  );

  return parts.join('');
}

export const pinwheelDefinition: ChartDefinition<'Pinwheel'> = {
  type: 'Pinwheel',
  name: '风向标',
  use: '指针式对比、旋转构成、紧凑占比',
  fields: 'items 的 label 为分类、value 为数值',
  dataShape: 'items',
  render,
};
