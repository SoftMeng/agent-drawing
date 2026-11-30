import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 径向进度：每个指标一个同心进度环，完成度即弧长。
 * 多个目标一起看，比横向进度条更省地方。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 84);
  const max = Math.max(...items.map((item) => item.value!));
  const inner = frame.radius * 0.24;
  const usable = frame.radius - inner;
  const gap = usable * 0.06;
  const thickness = (usable - gap * (items.length - 1)) / items.length;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const r0 = inner + (thickness + gap) * index;
    const r1 = r0 + thickness;
    const ratio = item.value! / (max || 1);
    const color = ctx.color(index % 6);

    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r1,
        rInner: r0,
        startAngle: -90,
        endAngle: 269.9,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r1,
        rInner: r0,
        startAngle: -90,
        endAngle: -90 + 360 * ratio,
        fill: color,
        stroke: 'none',
        opacity: 0.92,
      }),
    );

  });

  // 标签统一在所有环之后绘制：各环顶端竖排，互不遮挡
  items.forEach((item, index) => {
    const r0 = inner + (thickness + gap) * index;
    const r1 = r0 + thickness;
    const ratio = item.value! / (max || 1);
    const color = ctx.color(index % 6);
    const label = {
      x: frame.cx,
      y: frame.cy - (r0 + r1) / 2 + FONT.archItem * 0.34,
    };
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 120, FONT.archItem)],
        x: label.x,
        y: label.y,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
    // 环带够厚才写百分比，否则只留名称
    if (thickness >= FONT.archItem * 2.6) {
      parts.push(
        renderTextBlock({
          lines: [`${Math.round(ratio * 100)}%`],
          x: label.x,
          y: label.y + FONT.archItem * 1.25,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: readableText(color, DIAGRAM.cardInk, '#ffffff'),
          anchor: 'middle',
          weight: 700,
        }),
      );
    }
  });

  return parts.join('');
}

export const radialProgressDefinition: ChartDefinition<'RadialProgress'> = {
  type: 'RadialProgress',
  name: '径向进度',
  use: '多目标完成度、指标达成率、环形进度组',
  fields: 'items 的 label 为指标名、value 为当前值（组内最大值为满值）',
  dataShape: 'items',
  render,
};
