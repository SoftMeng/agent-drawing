import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderArrow, renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 双标图：样本点 + 两个维度轴向量（载荷）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const plot = { x: ctx.area.x + 120, y: ctx.area.y + 60, width: ctx.area.width - 220, height: ctx.area.height - 130 };
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height / 2;
  const xs = items.map((item) => item.value ?? 0);
  const ys = items.map((item) => item.secondary ?? 0);
  const xSpan = Math.max(...xs.map(Math.abs)) || 1;
  const ySpan = Math.max(...ys.map(Math.abs)) || 1;
  const parts: string[] = [];

  // 维度向量
  const vector = (dx: number, dy: number, label: string, color: string) =>
    renderArrow({
      x1: cx,
      y1: cy,
      x2: cx + dx,
      y2: cy + dy,
      color,
      strokeWidth: 2,
      handDrawn: options.isHandDrawn,
      seed: options.seed,
      marker: ctx.marker,
    }) +
    renderTextBlock({
      lines: [label],
      x: cx + dx,
      y: cy + dy - 8,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: color,
      anchor: 'middle',
      weight: 600,
    });

  // 坐标轴
  parts.push(
    renderLine({ x1: plot.x, y1: cy, x2: plot.x + plot.width, y2: cy, color: DIAGRAM.cardStroke, strokeWidth: 1 }),
    renderLine({ x1: cx, y1: plot.y, x2: cx, y2: plot.y + plot.height, color: DIAGRAM.cardStroke, strokeWidth: 1 }),
  );

  parts.push(
    vector(plot.width * 0.36, 0, '维度一', ctx.color(0)),
    vector(0, -plot.height * 0.36, '维度二', ctx.color(1)),
  );

  items.forEach((item, index) => {
    const x = cx + ((item.value ?? 0) / xSpan) * plot.width * 0.32;
    const y = cy - ((item.secondary ?? 0) / ySpan) * plot.height * 0.32;
    parts.push(
      renderDot({ cx: x, cy: y, r: 6, fill: ctx.color(index % 6), opacity: 0.85 }),
      renderTextBlock({
        lines: [item.label],
        x: x + 10,
        y: y + 4,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const biplotDefinition: ChartDefinition<'Biplot'> = {
  type: 'Biplot',
  name: '双标图',
  use: '主成分分析结果、维度载荷、样本结构',
  fields: 'items 的 value / secondary 为两个维度坐标，label 为样本名',
  dataShape: 'items',
  render,
};
