import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { density } from './dist-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 横向小提琴图：每个分类一行，形状是核密度，上下对称展开。
 * 比箱线图多一层分布形状，比竖版更好读长分类名。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || item.label.trim()))];
  const series = groups.map((group) => ({
    group,
    values: items
      .filter((item) => (item.group?.trim() || item.label.trim()) === group)
      .map((item) => item.value!),
  }));

  const scale = niceScale(
    Math.min(...items.map((item) => item.value!)),
    Math.max(...items.map((item) => item.value!)),
  );

  const labelWidth = Math.min(
    180,
    Math.max(...groups.map((group) => ctx.metrics.width(group, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, series.length, 200);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  series.forEach((entry, index) => {
    const baseY = top + slot * index + slot / 2;
    const color = ctx.color(index % 6);
    const halfHeight = Math.min(slot * 0.36, 46);
    const curve = density(entry.values, 48, { min: scale.min, max: scale.max });
    const peak = Math.max(...curve.map((point) => point.weight), 1e-6);

    const upper = curve.map((point) => ({
      x: xOf(point.value),
      y: baseY - (point.weight / peak) * halfHeight,
    }));
    const lower = curve
      .map((point) => ({ x: xOf(point.value), y: baseY + (point.weight / peak) * halfHeight }))
      .reverse();

    parts.push(
      renderPolygon({
        points: [...upper, ...lower],
        fill: color,
        stroke: 'none',
        opacity: 0.3,
      }),
    );

    for (const value of entry.values) {
      parts.push(
        renderDot({
          cx: xOf(value),
          cy: baseY,
          r: 2.8,
          fill: color,
          opacity: 0.85,
        }),
      );
    }

    parts.push(
      renderTextBlock({
        lines: [truncateText(entry.group, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );
  });

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * series.length + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.66,
      }),
    );
  }

  return parts.join('');
}

export const violinHorizontalDefinition: ChartDefinition<'ViolinHorizontal'> = {
  type: 'ViolinHorizontal',
  name: '横向小提琴图',
  use: '多分类分布形状对比、长分类名场景',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
