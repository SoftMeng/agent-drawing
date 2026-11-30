import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { ringFrame, ringPoint } from './ring-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 极坐标条形图：扇区角度均分，长度表示数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const max = Math.max(...values, 0) || 1;
  const frame = ringFrame(ctx.area, items.length, { innerRatio: 0.34, padding: 16 });

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const sector = frame.sectors[index]!;
    const ratio = Math.max(0.02, item.value! / max);
    const r1 = frame.rInner + (frame.rOuter - frame.rInner) * ratio;
    const color = ctx.color(index % 6);

    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r1,
        rInner: frame.rInner,
        startAngle: sector.start,
        endAngle: sector.end,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
        opacity: 0.9,
      }),
    );

    const mid = ringPoint(frame.cx, frame.cy, r1 + 8, (sector.start + sector.end) / 2);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 90, FONT.archItem)],
        x: mid.x,
        y: mid.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: theme.backgroundColor,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [truncateText(String(max), 120, FONT.axisLabel)],
      x: frame.cx,
      y: frame.cy + FONT.axisLabel * 0.35,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
    }),
  );

  return parts.join('');
}

export const radialBarDefinition: ChartDefinition<'RadialBar'> = {
  type: 'RadialBar',
  name: '极坐标条形图',
  use: '多维指标对比、雷达式量级展示',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
