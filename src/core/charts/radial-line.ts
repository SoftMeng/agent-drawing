import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint, radialValue } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 径向折线：折线的每个点落在极坐标上，半径即数值。
 * 时间序列转成环，节律与拐点都看得见。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 2) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 56);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const points = items.map((item, index) => ({
    item,
    point: polarPoint(frame, radialValue(item.value!, max, frame, 0.32), -90 + step * index),
  }));

  const parts: string[] = [
    ctx.title(),
    renderDot({
      cx: frame.cx,
      cy: frame.cy,
      r: frame.radius * 0.32,
      fill: 'none',
      stroke: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.4,
    }),
    renderPolyline(
      points.map((entry) => entry.point),
      { color: theme.primaryColor, strokeWidth: 2.4, handDrawn: ctx.options.isHandDrawn, seed: ctx.options.seed },
    ),
  ];

  points.forEach((entry, index) => {
    const color = ctx.color(index % 6);
    parts.push(
      renderDot({
        cx: entry.point.x,
        cy: entry.point.y,
        r: 4.5,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );

    const label = polarPoint(frame, frame.radius + 16, -90 + step * index);
    parts.push(
      renderTextBlock({
        lines: [truncateText(entry.item.label, 90, FONT.archItem)],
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

export const radialLineDefinition: ChartDefinition<'RadialLine'> = {
  type: 'RadialLine',
  name: '径向折线',
  use: '周期节律、环形趋势、极坐标时间线',
  fields: 'items 的 label 为节点名、value 为半径值',
  dataShape: 'items',
  render,
};
