import type { ChartContext, ChartDefinition } from './definition.js';
import { renderArcPath } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 进度环：圆环填充的比例即完成度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const count = items.length;
  const slot = ctx.area.width / count;
  const radius = Math.max(28, Math.min(slot * 0.4, (ctx.area.height - 90) * 0.42));
  const strokeWidth = Math.max(6, radius * 0.16);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const cx = ctx.area.x + slot * (index + 0.5);
    const cy = ctx.area.y + (ctx.area.height - radius * 2 - 40) / 2 + radius;
    const percent = Math.min(100, Math.max(0, item.value!));
    const color = ctx.color(index % 6);

    parts.push(
      renderArcPath({
        cx,
        cy,
        rx: radius,
        ry: radius,
        startAngle: 0,
        endAngle: 360,
        color: tint(theme.mutedColor, 0.75),
        strokeWidth,
        opacity: 0.28,
      }),
    );
    parts.push(
      renderArcPath({
        cx,
        cy,
        rx: radius,
        ry: radius,
        startAngle: -90,
        endAngle: -90 + (percent / 100) * 360,
        color,
        strokeWidth,
      }),
    );
    parts.push(
      renderDot({
        cx,
        cy,
        r: radius - strokeWidth / 2 - 1,
        fill: theme.backgroundColor,
        stroke: 'none',
        opacity: 0,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [`${Math.round(percent)}%`],
        x: cx,
        y: cy + FONT.nodeLabel * 0.36,
        fontSize: FONT.nodeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, slot - 16, FONT.archItem)],
        x: cx,
        y: cy + radius + 30,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const progressRingDefinition: ChartDefinition<'ProgressRing'> = {
  type: 'ProgressRing',
  name: '进度环',
  use: '完成度、达成率、健康度指标',
  fields: 'items 携带 value 百分比（0-100）',
  dataShape: 'items',
  render,
};
