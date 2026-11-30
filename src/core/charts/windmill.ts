import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 风车图：每根叶片从圆心向外张开，长度即数值。
 * 叶片会转 —— 构图有生气，数据仍是长度。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 64);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const hubRadius = frame.radius * 0.14;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const angle = -90 + step * index;
    const length = hubRadius + (frame.radius - hubRadius) * (item.value! / (max || 1));
    const halfWidth = Math.min(step * 0.32, 22);
    const color = ctx.color(index % 6);

    // 叶片：从圆心附近的窄边张到外端的宽边
    const twist = step * 0.3;
    const innerLeft = polarPoint(frame, hubRadius * 0.9, angle - halfWidth * 0.35);
    const innerRight = polarPoint(frame, hubRadius * 0.9, angle + halfWidth * 0.35);
    const outerRight = polarPoint(frame, length, angle + halfWidth + twist);
    const outerLeft = polarPoint(frame, length, angle - halfWidth + twist);

    parts.push(
      renderPolygon({
        points: [innerLeft, outerLeft, outerRight, innerRight],
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.9,
      }),
    );

    const label = polarPoint(frame, length + 20, angle);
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
      r: hubRadius * 0.62,
      fill: theme.backgroundColor,
      stroke: theme.mutedColor,
      strokeWidth: 1.5,
    }),
  );

  return parts.join('');
}

export const windmillDefinition: ChartDefinition<'Windmill'> = {
  type: 'Windmill',
  name: '风车图',
  use: '构成占比、旋转式对比、视觉化占比',
  fields: 'items 的 label 为分类、value 为数值',
  dataShape: 'items',
  render,
};
