import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 螺旋图：数值排成一条向外生长的螺旋，一圈圈读下去。
 * 长周期数据、逐轮积累的形态。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 72);
  const max = Math.max(...items.map((item) => item.value!));
  const step = 360 / items.length;
  const inner = frame.radius * 0.16;
  const thickness = ((frame.radius - inner) / items.length) * 0.82;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const angle = -90 + step * index;
    const r0 = inner + ((frame.radius - inner - thickness) * index) / Math.max(1, items.length - 1);
    const color = ctx.color(index % 6);

    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r0 + thickness,
        rInner: r0,
        startAngle: angle,
        endAngle: angle + step * 0.92,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.9,
      }),
    );

    const midAngle = angle + step * 0.46;
    const label = {
      x: frame.cx + Math.cos((midAngle * Math.PI) / 180) * (r0 + thickness / 2),
      y: frame.cy + Math.sin((midAngle * Math.PI) / 180) * (r0 + thickness / 2),
    };
    parts.push(
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: label.x,
        y: label.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.markInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  const caption = truncateText(items.map((item) => item.label).join(' → '), ctx.area.width - 40, FONT.archItem);
  parts.push(
    renderTextBlock({
      lines: [caption],
      x: frame.cx,
      y: ctx.area.y + ctx.area.height - 4,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      opacity: 0.8,
    }),
  );

  return parts.join('');
}

export const spiralChartDefinition: ChartDefinition<'SpiralChart'> = {
  type: 'SpiralChart',
  name: '螺旋图',
  use: '长周期累积、逐轮推进、节奏感叙事',
  fields: 'items 的 label 为节点名、value 为数值',
  dataShape: 'items',
  render,
};
