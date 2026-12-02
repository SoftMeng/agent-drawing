import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 势头图：中轴上下交替的势头条，正为主队、负为客队。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const midY = ctx.area.y + ctx.area.height * 0.5;
  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const barWidth = slot * 0.62;
  const maxAbs = Math.max(...items.map((item) => Math.abs(item.value ?? 0)), 1);
  const color = familyOf(ctx.color(0)).accent;
  const parts: string[] = [
    ctx.title(),
    renderLine({ x1: ctx.area.x, y1: midY, x2: ctx.area.x + ctx.area.width, y2: midY, color: DIAGRAM.connector, strokeWidth: 1.4 }),
  ];

  items.forEach((item, index) => {
    const momentum = item.value ?? 0;
    const height = (Math.abs(momentum) / maxAbs) * (ctx.area.height * 0.38);
    const x = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5) - barWidth / 2;
    const up = momentum >= 0;

    parts.push(
      renderSurface({
        path: shapePath('rect', barWidth, Math.max(4, height), options.seed + index, options.isHandDrawn, 4),
        x,
        y: up ? midY - height : midY,
        fill: up ? color : DIAGRAM.connector,
        opacity: up ? 0.9 : 0.8,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, slot - SPACE.xs, FONT.archItemMin)],
        x: x + barWidth / 2,
        y: up ? midY - height - 8 : midY + height + 16,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  });

  parts.push(
    renderTextBlock({ lines: ['主队势头 ↑'], x: ctx.area.x, y: ctx.area.y + 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.groupInk, anchor: 'start' }),
    renderTextBlock({ lines: ['客队势头 ↓'], x: ctx.area.x + ctx.area.width, y: ctx.area.y + ctx.area.height - 4, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.groupInk, anchor: 'end' }),
  );

  return parts.join('');
}

export const momentumChartDefinition: ChartDefinition<'MomentumChart'> = {
  type: 'MomentumChart',
  name: '势头图',
  use: '比赛势头、舆论倾向、情绪正负波动',
  fields: 'items 的 label 为时点、value 为势头值（-100~100，正为主队优势）',
  dataShape: 'items',
  render,
};
