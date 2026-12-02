import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 交期瀑布：各环节耗时依次累加，末行为总交期。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const total = items.reduce((sum, item) => sum + Math.abs(item.value ?? 0), 0);
  const nameW = 128;
  const plot = {
    x: ctx.area.x + nameW,
    y: ctx.area.y,
    width: ctx.area.width - nameW - 96,
    height: ctx.area.height,
  };
  const rowH = Math.min(48, plot.height / (items.length + 1));
  const span = total || 1;
  const parts: string[] = [ctx.title()];

  let cursor = 0;
  items.forEach((item, index) => {
    const days = Math.abs(item.value ?? 0);
    const start = plot.x + plot.width * (cursor / span);
    const width = Math.max(6, plot.width * (days / span));
    cursor += days;
    const y = plot.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, nameW - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', width, rowH - 16, options.seed + index, options.isHandDrawn, 7),
        x: start,
        y: y + 8,
        fill: color,
        opacity: 0.9,
      }),
      renderTextBlock({
        lines: [`${days} 天`],
        x: start + width + SPACE.sm,
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );

    if (index > 0) {
      const prevEnd = plot.x + plot.width * ((cursor - days) / span);
      parts.push(
        renderLine({
          x1: prevEnd,
          y1: y - rowH + 8,
          x2: prevEnd,
          y2: y + 8,
          color: DIAGRAM.connector,
          strokeWidth: 1,
          opacity: 0.6,
        }),
      );
    }
  });

  const totalY = plot.y + rowH * items.length;
  parts.push(
    renderTextBlock({
      lines: ['总交期'],
      x: ctx.area.x,
      y: totalY + rowH / 2 + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 700,
    }),
    renderSurface({
      path: shapePath('rect', plot.width, rowH - 16, options.seed + items.length, options.isHandDrawn, 7),
      x: plot.x,
      y: totalY + 8,
      fill: DIAGRAM.emptyCell,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1,
    }),
    renderTextBlock({
      lines: [`${total} 天`],
      x: plot.x + plot.width / 2,
      y: totalY + rowH / 2 + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 700,
    }),
  );

  return parts.join('');
}

export const leadTimeWaterfallDefinition: ChartDefinition<'LeadTimeWaterfall'> = {
  type: 'LeadTimeWaterfall',
  name: '交期瀑布图',
  use: '订单交付周期拆解、环节耗时分析、交期压缩',
  fields: 'items 的 label 为环节、value 为该环节耗时（天），按顺序累加',
  dataShape: 'items',
  render,
};
