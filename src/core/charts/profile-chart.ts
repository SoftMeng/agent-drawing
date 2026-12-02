import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 能力剖面：每项一条横条，分数 0~100，附基准线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const labelWidth = 120;
  const plot = {
    x: ctx.area.x + labelWidth,
    y: ctx.area.y,
    width: ctx.area.width - labelWidth - 60,
    height: ctx.area.height,
  };
  const rowHeight = Math.min(44, plot.height / items.length);
  const top = plot.y + (plot.height - rowHeight * items.length) / 2;
  const baseline = 80;
  const parts: string[] = [];

  // 基准线
  parts.push(
    renderLine({
      x1: plot.x + (plot.width * baseline) / 100,
      y1: top - 6,
      x2: plot.x + (plot.width * baseline) / 100,
      y2: top + rowHeight * items.length,
      color: DIAGRAM.connector,
      strokeWidth: 1,
      opacity: 0.5,
    }),
    renderTextBlock({
      lines: [`基准 ${baseline}`],
      x: plot.x + (plot.width * baseline) / 100,
      y: top - 12,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'middle',
    }),
  );

  items.forEach((item, index) => {
    const y = top + index * rowHeight;
    const score = Math.max(0, Math.min(100, item.value ?? 0));
    const barY = y + rowHeight / 2 - 9;
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: plot.x - 12,
        y: barY + 14,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
      }),
      renderSurface({
        path: shapePath('rect', plot.width, 18, options.seed + index, options.isHandDrawn, 5),
        x: plot.x,
        y: barY,
        fill: DIAGRAM.emptyCell,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(2, (plot.width * score) / 100), 18, options.seed + index, options.isHandDrawn, 5),
        x: plot.x,
        y: barY,
        fill: ctx.color(index % 6),
        opacity: 0.88,
      }),
      renderTextBlock({
        lines: [String(Math.round(score))],
        x: plot.x + (plot.width * score) / 100 + 8,
        y: barY + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const profileChartDefinition: ChartDefinition<'ProfileChart'> = {
  type: 'ProfileChart',
  name: '能力剖面图',
  use: '能力评估、多维打分、与基准对比',
  fields: 'items 的 label 为指标、value 为 0~100 分数',
  dataShape: 'items',
  render,
};
