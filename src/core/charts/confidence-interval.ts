import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 置信区间图：每个指标一行，点估计是圆点，横线是置信区间。
 * 一眼看出「估计值是多少」与「不确定性有多大」。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const rows = items.map((item) => ({
    label: item.label.trim(),
    center: item.value!,
    radius: Math.max(0, item.secondary ?? 0),
  }));

  const bounds = rows.flatMap((row) => [row.center - row.radius, row.center + row.radius]);
  const scale = niceScale(Math.min(...bounds), Math.max(...bounds));

  const labelWidth = Math.min(
    200,
    Math.max(...rows.map((row) => ctx.metrics.width(row.label, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, rows.length, 150);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  // 零参考线：跨越正负时说明方向
  if (scale.min < 0 && scale.max > 0) {
    parts.push(
      renderLine({
        x1: xOf(0),
        y1: top,
        x2: xOf(0),
        y2: top + slot * rows.length,
        color: theme.mutedColor,
        strokeWidth: 1,
        opacity: 0.28,
      }),
    );
  }

  rows.forEach((row, index) => {
    const baseY = top + slot * index + slot / 2;
    const color = ctx.color(index % 6);

    parts.push(
      renderTextBlock({
        lines: [truncateText(row.label, labelWidth - 12, FONT.archItem)],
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

    if (row.radius > 0) {
      parts.push(
        renderLine({
          x1: xOf(row.center - row.radius),
          y1: baseY,
          x2: xOf(row.center + row.radius),
          y2: baseY,
          color,
          strokeWidth: 3,
          opacity: 0.45,
        }),
      );
      for (const edge of [row.center - row.radius, row.center + row.radius]) {
        parts.push(
          renderLine({
            x1: xOf(edge),
            y1: baseY - 7,
            x2: xOf(edge),
            y2: baseY + 7,
            color,
            strokeWidth: 1.6,
            opacity: 0.8,
          }),
        );
      }
    }

    parts.push(
      renderDot({
        cx: xOf(row.center),
        cy: baseY,
        r: 5,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.4,
      }),
    );
  });

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * rows.length + FONT.axisLabel * 1.5,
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

export const confidenceIntervalDefinition: ChartDefinition<'ConfidenceInterval'> = {
  type: 'ConfidenceInterval',
  name: '置信区间图',
  use: '点估计与不确定性、指标波动范围',
  fields: 'items 的 label 为指标名、value 为点估计、secondary 为置信半径',
  dataShape: 'items',
  render,
};
