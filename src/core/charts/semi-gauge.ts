import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { polarPoint } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 半圆仪表：一个大表盘，指针指向当前值，刻度两端标出上下限。
 * 单个核心指标的仪表盘该有的样子。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const item = items[0]!;
  const max = items.length > 1 ? Math.max(...items.map((entry) => entry.value!)) : 100;
  const ratio = Math.max(0, Math.min(1, item.value! / (max || 1)));

  const labelWidth = 260;
  const gaugeWidth = Math.min(ctx.area.width - labelWidth, ctx.area.height * 1.5);
  const radius = Math.min(gaugeWidth / 2, ctx.area.height * 0.72);
  const cx = ctx.area.x + labelWidth + radius;
  const cy = ctx.area.y + ctx.area.height * 0.78;
  const thickness = Math.max(14, radius * 0.16);
  const color = ctx.color(0);

  const parts: string[] = [
    ctx.title(),
    renderDonutSector({
      cx,
      cy,
      rOuter: radius,
      rInner: radius - thickness,
      startAngle: 180,
      endAngle: 360,
      fill: DIAGRAM.groupFill,
      stroke: 'none',
    }),
    renderDonutSector({
      cx,
      cy,
      rOuter: radius,
      rInner: radius - thickness,
      startAngle: 180,
      endAngle: 180 + 180 * ratio,
      fill: color,
      stroke: 'none',
      opacity: 0.92,
    }),
  ];

  // 指针：指向当前值的角度
  const needle = polarPoint({ cx, cy, radius: 0 }, radius - thickness - 6, 180 + 180 * ratio);
  parts.push(
    renderLine({
      x1: cx,
      y1: cy,
      x2: needle.x,
      y2: needle.y,
      color: DIAGRAM.cardInk,
      strokeWidth: 2.6,
    }),
    renderDot({ cx, cy, r: 6, fill: DIAGRAM.cardInk }),
  );

  parts.push(
    renderTextBlock({
      lines: [String(Math.round(item.value!))],
      x: cx,
      y: cy - radius * 0.34,
      fontSize: FONT.nodeLabelLarge,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: SURFACE_INK,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: [truncateText(item.label, labelWidth - SPACE.xl, FONT.archGroup)],
      x: ctx.area.x,
      y: cy - FONT.archGroup * 0.2,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
  );

  if (item.description) {
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.description, labelWidth - SPACE.xl, FONT.archItem)],
        x: ctx.area.x,
        y: cy + FONT.archItem * 1.6,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        opacity: 0.8,
      }),
    );
  }

  // 刻度两端
  parts.push(
    renderTextBlock({
      lines: ['0'],
      x: cx - radius,
      y: cy + FONT.archItem * 1.6,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      opacity: 0.8,
    }),
    renderTextBlock({
      lines: [String(Math.round(max))],
      x: cx + radius,
      y: cy + FONT.archItem * 1.6,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      opacity: 0.8,
    }),
  );

  return parts.join('');
}

export const semiGaugeDefinition: ChartDefinition<'SemiGauge'> = {
  type: 'SemiGauge',
  name: '半圆仪表',
  use: '单指标仪表盘、完成度仪表、目标达成',
  fields: 'items 取第一个：label 为指标名、value 为当前值、description 为说明',
  dataShape: 'items',
  render,
};
