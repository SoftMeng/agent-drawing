import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

const TAU = Math.PI * 2;

/** 圆上一点的钟表角（12 点方向为 0、顺时针为正）。 */
function clockAngle(dx: number, dy: number): number {
  return ((Math.atan2(dx, -dy) / TAU) * 360 + 360) % 360;
}

function pointAt(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg / 360) * TAU;
  return { x: cx + Math.sin(rad) * radius, y: cy - Math.cos(rad) * radius };
}

function arcPoints(cx: number, cy: number, radius: number, fromDeg: number, toDeg: number, steps = 28): { x: number; y: number }[] {
  return Array.from({ length: steps + 1 }, (_, index) =>
    pointAt(cx, cy, radius, fromDeg + ((toDeg - fromDeg) * index) / steps),
  );
}

/** 水波图：圆形容器 + 波动液面，液面高度即数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const columns = Math.min(items.length, Math.max(1, Math.floor(ctx.area.width / 220)));
  const rows = Math.ceil(items.length / columns);
  const cellW = ctx.area.width / columns;
  const cellH = ctx.area.height / rows;
  const radius = Math.min(cellW, cellH) * 0.36;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const cx = ctx.area.x + cellW * ((index % columns) + 0.5);
    const cy = ctx.area.y + cellH * (Math.floor(index / columns) + 0.5);
    const color = familyOf(ctx.color(index % 6)).accent;

    // 液面：水平弦的高度与半宽
    const offset = radius * (1 - 2 * ratio);
    const halfWidth = Math.sqrt(Math.max(0, radius * radius - offset * offset));
    const left = { x: cx - halfWidth, y: cy + offset };
    const right = { x: cx + halfWidth, y: cy + offset };
    const steps = 18;
    const wave = Array.from({ length: steps + 1 }, (_, step) => {
      const t = step / steps;
      return {
        x: left.x + (right.x - left.x) * t,
        y: left.y + Math.sin(t * Math.PI * 3 + index * 1.7) * radius * 0.035,
      };
    });
    const rightAngle = clockAngle(halfWidth, offset);
    const leftAngle = clockAngle(-halfWidth, offset);
    const bottom = arcPoints(cx, cy, radius, rightAngle, leftAngle + (leftAngle < rightAngle ? 360 : 0));

    parts.push(
      renderDot({ cx, cy, r: radius, fill: DIAGRAM.emptyCell, stroke: DIAGRAM.cardStroke, strokeWidth: 1.4 }),
      renderPolygon({ points: [...wave, ...bottom], fill: color, opacity: 0.78 }),
      renderTextBlock({
        lines: [`${Math.round(item.value ?? 0)}%`],
        x: cx,
        y: cy + FONT.badge * 0.36,
        fontSize: FONT.badge,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(color),
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [item.label],
        x: cx,
        y: cy + radius + 24,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const liquidChartDefinition: ChartDefinition<'LiquidChart'> = {
  type: 'LiquidChart',
  name: '水波图',
  use: '完成度水量展示、KPI 水位、活动进度',
  fields: 'items 的 label 为条目、value 为百分比（0~100）',
  dataShape: 'items',
  render,
};
