import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { swarmOffsets } from './dist-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 蜂群图：每个观测一个点，x 相同或相近的点自动错开。
 * 分布的疏密与离群点一眼可见，又不像直方图那样丢失原始位置。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || '全部'))];
  const scale = niceScale(
    Math.min(...items.map((item) => item.value!)),
    Math.max(...items.map((item) => item.value!)),
  );

  const labelWidth = Math.min(
    160,
    Math.max(...groups.map((group) => ctx.metrics.width(group, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, groups.length, 240);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  groups.forEach((group, index) => {
    const values = items
      .filter((item) => (item.group?.trim() || '全部') === group)
      .map((item) => item.value!)
      .sort((a, b) => a - b);
    const baseY = top + slot * index + slot / 2;

    parts.push(
      renderTextBlock({
        lines: [truncateText(group, labelWidth - 12, FONT.archItem)],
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
      renderLine({
        x1: plotX,
        y1: baseY,
        x2: plotX + plotWidth,
        y2: baseY,
        color: theme.mutedColor,
        strokeWidth: 1,
        opacity: 0.18,
      }),
    );

    const offsets = swarmOffsets(values, 4.6);
    values.forEach((value, pointIndex) => {
      parts.push(
        renderDot({
          cx: xOf(value),
          cy: baseY + offsets[pointIndex]!,
          r: 4.6,
          fill: ctx.color(index % 6),
          stroke: theme.backgroundColor,
          strokeWidth: 1,
        }),
      );
    });
  });

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * groups.length + FONT.axisLabel * 1.5,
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

export const beeswarmDefinition: ChartDefinition<'Beeswarm'> = {
  type: 'Beeswarm',
  name: '蜂群图',
  use: '分布形态、密度疏密、离群点识别',
  fields: 'items 的 label 为观测名、group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
