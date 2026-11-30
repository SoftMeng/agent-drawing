import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 工期对比图：每件事一行横条，长度就是工期，虚线是平均工期。
 * 谁拖了后腿、谁比平均快，一眼分出来。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const scale = niceScale(0, Math.max(...values));
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;

  const labelWidth = Math.min(
    190,
    Math.max(...items.map((item) => ctx.metrics.width(item.label, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, items.length, 96);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const baseY = top + slot * index + slot / 2;
    const color = ctx.color(index % 6);
    const barHeight = Math.min(20, slot * 0.34);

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

    parts.push(
      renderPanel({
        x: plotX,
        y: baseY - barHeight / 2,
        width: Math.max(3, xOf(item.value!) - plotX),
        height: barHeight,
        radius: barHeight / 2,
        fill: color,
        stroke: 'none',
        opacity: 0.85,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [`${formatTick(item.value!)} 天`],
        x: xOf(item.value!) + 8,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'start',
        opacity: 0.8,
      }),
    );
  });

  // 平均工期参考线
  parts.push(
    renderLine({
      x1: xOf(mean),
      y1: top,
      x2: xOf(mean),
      y2: top + slot * items.length,
      color: theme.dangerColor,
      strokeWidth: 1.4,
      opacity: 0.6,
    }),
    renderTextBlock({
      lines: [`平均 ${formatTick(Math.round(mean * 10) / 10)} 天`],
      x: xOf(mean),
      y: top - 6,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.dangerColor,
      anchor: 'middle',
      weight: 600,
    }),
  );
  parts.push(
    renderDot({
      cx: xOf(mean),
      cy: top - 14,
      r: 0.1,
      fill: theme.dangerColor,
    }),
  );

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

export const durationChartDefinition: ChartDefinition<'DurationChart'> = {
  type: 'DurationChart',
  name: '工期对比图',
  use: '任务工期对照、平均工期、拖延定位',
  fields: 'items 的 label 为事项、value 为工期天数',
  dataShape: 'items',
  render,
};
