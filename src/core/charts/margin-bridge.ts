import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 毛利桥：收入逐项扣减到毛利的瀑布。首项为收入、中间为增减项、末项缺省时自动结算为毛利。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const revenue = items[0]!.value!;
  const declaredMargin = items.at(-1)!.value!;
  const steps = declaredMargin > 0 && items.length > 2 ? items.slice(1, -1) : items.slice(1);
  const margin = declaredMargin > 0 && items.length > 2 ? declaredMargin : revenue + steps.reduce((sum, step) => sum + step.value!, 0);
  const levels = [revenue, ...steps.map((_, index) => revenue + steps.slice(0, index + 1).reduce((sum, step) => sum + step.value!, 0))];
  const peak = Math.max(...levels, margin);
  const baseline = Math.min(...levels, margin, 0);
  const span = peak - baseline || 1;

  const barAreaHeight = ctx.area.height - FONT.edgeLabel * 2.6;
  const barTop = ctx.area.y;
  const yOf = (value: number) => barTop + barAreaHeight * (1 - (value - baseline) / span);
  const slot = ctx.area.width / (steps.length + 2);
  const barWidth = Math.min(120, slot * 0.62);
  const labelY = barTop + barAreaHeight + FONT.axisLabel * 1.4;
  const parts: string[] = [ctx.title()];

  let running = revenue;
  const firstX = ctx.area.x + (slot - barWidth) / 2;
  parts.push(
    renderSurface({
      path: shapePath('rect', barWidth, Math.max(4, yOf(baseline) - yOf(revenue)), options.seed, options.isHandDrawn, 6),
      x: firstX,
      y: yOf(revenue),
      fill: familyOf(ctx.color(0)).accent,
      opacity: 0.85,
    }),
    renderTextBlock({
      lines: [revenue.toLocaleString('zh-CN')],
      x: firstX + barWidth / 2,
      y: yOf(revenue) - FONT.axisLabel * 0.6,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 600,
    }),
    renderTextBlock({
      lines: [truncateText(items[0]!.label, slot - SPACE.sm, FONT.axisLabel)],
      x: firstX + barWidth / 2,
      y: labelY,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
    }),
  );

  steps.forEach((step, index) => {
    const from = running;
    running += step.value!;
    const top = yOf(Math.max(from, running));
    const bottom = yOf(Math.min(from, running));
    const x = ctx.area.x + slot * (index + 1) + (slot - barWidth) / 2;
    const color = step.value! >= 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor;

    parts.push(
      renderSurface({
        path: shapePath('rect', barWidth, Math.max(4, bottom - top), options.seed + index + 1, options.isHandDrawn, 6),
        x,
        y: top,
        fill: color,
        opacity: 0.55,
      }),
      renderPolyline([{ x: x - slot + barWidth + (slot - barWidth) / 2, y: yOf(from) }, { x: x, y: yOf(from) }], { color: DIAGRAM.connector, strokeWidth: 1, dash: '4 4', handDrawn: options.isHandDrawn, seed: options.seed + index }),
      renderPolyline([{ x: x + barWidth, y: yOf(running) }, { x: x + slot - (slot - barWidth) / 2, y: yOf(running) }], { color: DIAGRAM.connector, strokeWidth: 1, dash: '4 4', handDrawn: options.isHandDrawn, seed: options.seed + index }),
      renderTextBlock({
        lines: [step.value!.toLocaleString('zh-CN')],
        x: x + barWidth / 2,
        y: top - FONT.axisLabel * 0.6,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [truncateText(step.label, slot - SPACE.sm, FONT.axisLabel)],
        x: x + barWidth / 2,
        y: labelY,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  });

  const marginX = ctx.area.x + slot * (steps.length + 1) + (slot - barWidth) / 2;
  const marginFamily = familyOf(ctx.color(3));
  parts.push(
    renderSurface({
      path: shapePath('rect', barWidth, Math.max(4, yOf(baseline) - yOf(margin)), options.seed + steps.length + 1, options.isHandDrawn, 6),
      x: marginX,
      y: yOf(margin),
      fill: marginFamily.accent,
      opacity: 0.9,
    }),
    renderPolyline([{ x: marginX - slot + barWidth + (slot - barWidth) / 2, y: yOf(running) }, { x: marginX, y: yOf(running) }], { color: DIAGRAM.connector, strokeWidth: 1, dash: '4 4', handDrawn: options.isHandDrawn, seed: options.seed }),
    renderTextBlock({
      lines: [margin.toLocaleString('zh-CN')],
      x: marginX + barWidth / 2,
      y: yOf(margin) - FONT.axisLabel * 0.6,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: [truncateText(declaredMargin > 0 && items.length > 2 ? items.at(-1)!.label : '毛利', slot - SPACE.sm, FONT.axisLabel)],
      x: marginX + barWidth / 2,
      y: labelY,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: marginFamily.accent,
      anchor: 'middle',
      weight: 700,
    }),
  );

  return parts.join('');
}

export const marginBridgeDefinition: ChartDefinition<'MarginBridge'> = {
  type: 'MarginBridge',
  name: '毛利桥',
  use: '收入到毛利的扣减路径、利润桥、价量拆解',
  fields: 'items 首项为收入（正）、中间项为增减项、末项可省略（缺省自动结算为毛利）',
  dataShape: 'items',
  render,
};
