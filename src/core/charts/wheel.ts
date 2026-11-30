import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { ringFrame } from './ring-kit.js';
import { FONT } from '../design/tokens.js';

/** 轮盘图：中心枢纽 + 扇区 + 轮缘标签。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const frame = ringFrame(ctx.area, items.length, { innerRatio: 0.3 });
  const labelRadius = frame.rOuter + FONT.axisLabel * 2;

  const parts: string[] = [ctx.title()];
  items.forEach((item, index) => {
    const sector = frame.sectors[index]!;
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: frame.rOuter,
        rInner: frame.rInner,
        startAngle: sector.start,
        endAngle: sector.end,
        fill: ctx.color(index % 5),
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );

    const angle = ((sector.start + sector.end) / 2) * (Math.PI / 180);
    const x = frame.cx + Math.cos(angle) * labelRadius;
    const y = frame.cy + Math.sin(angle) * labelRadius;
    parts.push(
      renderDot({
        cx: frame.cx + Math.cos(angle) * (frame.rOuter - FONT.axisLabel * 1.2),
        cy: frame.cy + Math.sin(angle) * (frame.rOuter - FONT.axisLabel * 1.2),
        r: 3,
        fill: theme.primaryColor,
        opacity: 0.6,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x,
        y: y + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: Math.abs(Math.cos(angle)) < 0.25 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end',
        weight: 600,
      }),
    );
  });

  parts.push(
    renderDot({
      cx: frame.cx,
      cy: frame.cy,
      r: frame.rInner * 0.72,
      fill: theme.backgroundColor,
      stroke: theme.primaryColor,
      strokeWidth: 2,
    }),
  );

  return parts.join('');
}

export const wheelDefinition: ChartDefinition<'Wheel'> = {
  type: 'Wheel',
  name: '轮盘图',
  use: '围绕一个主题的并列构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
