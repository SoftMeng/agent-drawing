import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 三元相图：三项占比归一到 100%。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const size = Math.min(ctx.area.width, ctx.area.height) - 80;
  const top = ctx.area.y + (ctx.area.height - size) / 2 + 20;
  const left = ctx.area.x + (ctx.area.width - size) / 2;
  const parts: string[] = [];

  // 三角顶点：上（A）、左下（B）、右下（C）
  const vertices = {
    a: { x: left + size / 2, y: top },
    b: { x: left, y: top + size },
    c: { x: left + size, y: top + size },
  };
  // 三角边框
  parts.push(
    renderLine({ x1: vertices.a.x, y1: vertices.a.y, x2: vertices.b.x, y2: vertices.b.y, color: DIAGRAM.cardStroke, strokeWidth: 1.4 }),
    renderLine({ x1: vertices.b.x, y1: vertices.b.y, x2: vertices.c.x, y2: vertices.c.y, color: DIAGRAM.cardStroke, strokeWidth: 1.4 }),
    renderLine({ x1: vertices.c.x, y1: vertices.c.y, x2: vertices.a.x, y2: vertices.a.y, color: DIAGRAM.cardStroke, strokeWidth: 1.4 }),
  );

  parts.push(
    renderTextBlock({
      lines: ['A'],
      x: vertices.a.x,
      y: vertices.a.y - 14,
      fontSize: FONT.archGroupTitle,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: ['B'],
      x: vertices.b.x - 12,
      y: vertices.b.y + 16,
      fontSize: FONT.archGroupTitle,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: ['C'],
      x: vertices.c.x + 12,
      y: vertices.c.y + 16,
      fontSize: FONT.archGroupTitle,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      weight: 700,
    }),
  );

  items.forEach((item, index) => {
    const a = Math.max(0, item.value ?? 0);
    const b = Math.max(0, item.secondary ?? 0);
    const c = Math.max(0, item.duration ?? 0);
    const total = a + b + c || 1;
    const x = (a * vertices.a.x + b * vertices.b.x + c * vertices.c.x) / total;
    const y = (a * vertices.a.y + b * vertices.b.y + c * vertices.c.y) / total;
    parts.push(
      renderDot({ cx: x, cy: y, r: 7, fill: ctx.color(index % 6), opacity: 0.85 }),
      renderTextBlock({
        lines: [item.label],
        x: x + 12,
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

export const ternaryPlotDefinition: ChartDefinition<'TernaryPlot'> = {
  type: 'TernaryPlot',
  name: '三元相图',
  use: '三成分占比、配比分析、配方对比',
  fields: 'items 的 value / secondary / duration 为三项占比（自动归一），label 为样本名',
  dataShape: 'items',
  render,
};
