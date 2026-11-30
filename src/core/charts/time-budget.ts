import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 时间预算图：每项任务两根条，浅色是计划工时，深色是实际工时。
 * 超支还是省下来了、差多少，一行看完。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const bounds = items.flatMap((item) => [item.value!, item.secondary ?? 0]);
  const scale = niceScale(0, Math.max(...bounds));

  const labelWidth = Math.min(
    190,
    Math.max(...items.map((item) => ctx.metrics.width(item.label, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, items.length, 92);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const baseY = top + slot * index + slot / 2;
    const barHeight = Math.min(15, slot * 0.24);
    const planned = item.secondary ?? 0;
    const actual = item.value!;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.archItem)],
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

    // 计划工时：浅色长条
    if (planned > 0) {
      parts.push(
        renderPanel({
          x: plotX,
          y: baseY - barHeight - 2,
          width: Math.max(3, xOf(planned) - plotX),
          height: barHeight,
          radius: 3,
          fill: theme.mutedColor,
          stroke: 'none',
          opacity: 0.3,
          handDrawn: options.isHandDrawn,
          seed: options.seed + index * 2,
        }),
      );
    }
    // 实际工时：主题色长条
    parts.push(
      renderPanel({
        x: plotX,
        y: baseY + 2,
        width: Math.max(3, xOf(actual) - plotX),
        height: barHeight,
        radius: 3,
        fill: ctx.color(index % 6),
        stroke: 'none',
        opacity: 0.9,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index * 2 + 1,
      }),
    );

    const diff = actual - planned;
    const verdict = planned <= 0 ? '' : diff > 0 ? `超 ${formatTick(Math.round(diff * 10) / 10)}` : `省 ${formatTick(Math.round(-diff * 10) / 10)}`;
    parts.push(
      renderTextBlock({
        lines: [`${formatTick(actual)}h${verdict ? ` · ${verdict}` : ''}`],
        x: Math.max(xOf(actual), xOf(planned)) + 8,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: diff > 0 ? theme.dangerColor : theme.mutedColor,
        anchor: 'start',
        opacity: 0.85,
      }),
    );
  });

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * items.length + FONT.axisLabel * 1.5,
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

export const timeBudgetDefinition: ChartDefinition<'TimeBudget'> = {
  type: 'TimeBudget',
  name: '时间预算图',
  use: '计划与实际工时对比、超支预警、投入复盘',
  fields: 'items 的 label 为任务、value 为实际工时、secondary 为计划工时',
  dataShape: 'items',
  render,
};
