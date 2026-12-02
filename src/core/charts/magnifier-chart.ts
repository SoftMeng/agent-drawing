import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderCategoryAxis, type AxisStyle, type ValueScale } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 放大镜图：整体折线小图 + 圆形放大镜复现焦点区段。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 4) return '';

  const values = items.map((item) => item.value ?? 0);
  const scale: ValueScale = niceScale(Math.min(...values), Math.max(...values));
  const plot = {
    x: ctx.area.x + 60,
    y: ctx.area.y + ctx.area.height * 0.58,
    width: ctx.area.width - 120,
    height: ctx.area.height * 0.3,
  };
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const points = items.map((item, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - ((item.value ?? 0) - scale.min) / span),
  }));
  const color = familyOf(ctx.color(0)).accent;

  // 放大镜：中心取序列中段
  const focusIndex = Math.floor(items.length / 2);
  const lensCx = ctx.area.x + ctx.area.width * 0.62;
  const lensCy = ctx.area.y + ctx.area.height * 0.3;
  const lensRadius = Math.min(ctx.area.width, ctx.area.height) * 0.2;
  const zoom = 2.4;

  const lensValues: { x: number; y: number }[] = [];
  items.forEach((item, index) => {
    const dx = points[index]!.x - points[focusIndex]!.x;
    const dy = (points[index]!.y - points[focusIndex]!.y) * zoom;
    const x = lensCx + dx * zoom;
    const y = lensCy + dy;
    if (Math.hypot(x - lensCx, y - lensCy) <= lensRadius - 4) {
      lensValues.push({ x, y });
    }
  });

  const parts: string[] = [
    ctx.title(),
    renderPolyline(points, { color, strokeWidth: 2, handDrawn: options.isHandDrawn, seed: options.seed }),
    renderDot({ cx: points[focusIndex]!.x, cy: points[focusIndex]!.y, r: 5, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel } satisfies AxisStyle,
    ),
    renderDot({ cx: lensCx, cy: lensCy, r: lensRadius, fill: DIAGRAM.cardFill, stroke: color, strokeWidth: 2 }),
  ];
  if (lensValues.length >= 2) {
    parts.push(renderPolyline(lensValues, { color, strokeWidth: 3, handDrawn: options.isHandDrawn, seed: options.seed + 1 }));
  }
  parts.push(
    renderTextBlock({
      lines: [items[focusIndex]!.label],
      x: lensCx,
      y: lensCy - lensRadius - 10,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const magnifierChartDefinition: ChartDefinition<'MagnifierChart'> = {
  type: 'MagnifierChart',
  name: '放大镜图',
  use: '局部细节强调、趋势特写、异常点放大',
  fields: 'items 的 label 为时点、value 为数值；中位点被圆形放大镜放大复现',
  dataShape: 'items',
  render,
};
