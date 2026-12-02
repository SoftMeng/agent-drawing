import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 透镜图：靠近透镜中心的条目被放大强调，鱼眼式表达焦点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 3) return '';

  const lensCx = ctx.area.x + ctx.area.width * 0.5;
  const lensCy = ctx.area.y + ctx.area.height * 0.5;
  const lensRadius = Math.min(ctx.area.width, ctx.area.height) * 0.26;
  const step = (ctx.area.width - 160) / (items.length - 1);
  const parts: string[] = [ctx.title()];

  parts.push(
    renderDot({ cx: lensCx, cy: lensCy, r: lensRadius, fill: DIAGRAM.emptyCell, stroke: DIAGRAM.cardStroke, strokeWidth: 1.4 }),
  );

  items.forEach((item, index) => {
    const x = ctx.area.x + 80 + step * index;
    const wave = Math.sin((index / (items.length - 1)) * Math.PI * 2) * ctx.area.height * 0.16;
    const y = lensCy + wave;
    const distance = Math.hypot(x - lensCx, y - lensCy);
    // 透镜放大：越靠近中心，点越大
    const zoom = 1 + Math.max(0, 1 - distance / lensRadius) * 1.8;
    const base = 5 + (item.value ?? 0) / Math.max(...items.map((candidate) => candidate.value ?? 0), 1) * 10;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderDot({ cx: x, cy: y, r: base * zoom, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.4, opacity: 0.9 }),
      renderTextBlock({
        lines: [item.label],
        x,
        y: y + base * zoom + 18,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 500,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: ['透镜焦点'],
      x: lensCx,
      y: lensCy - lensRadius - 12,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'middle',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const lensChartDefinition: ChartDefinition<'LensChart'> = {
  type: 'LensChart',
  name: '透镜图',
  use: '焦点强调、鱼眼视图、重点条目放大',
  fields: 'items 的 label 为条目、value 为基准量级；透镜中心的条目被放大',
  dataShape: 'items',
  render,
};
