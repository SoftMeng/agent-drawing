import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { boxStats } from './dist-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 横向箱线图：每个分类一行，箱体是四分位区间，中线是中位数，须线到极值。
 * 横向排布让长分类名读得舒服，也便于多行对照。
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
    const stats = boxStats(entry.values);
    const baseY = top + slot * index + slot / 2;
    const color = ctx.color(index % 6);
    const boxHeight = Math.min(38, slot * 0.46);
    const whisker = Math.min(stats.q3 - stats.q1, (stats.q3 - stats.q1) * 1.5) || stats.iqr || 1;
    const low = Math.max(stats.min, stats.q1 - whisker);
    const high = Math.min(stats.max, stats.q3 + whisker);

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

    // 须线
    parts.push(
      renderLine({
        x1: xOf(low),
        y1: baseY,
        x2: xOf(high),
        y2: baseY,
        color: theme.mutedColor,
        strokeWidth: 1.4,
        opacity: 0.65,
      }),
    );
    for (const value of [low, high]) {
      parts.push(
        renderLine({
          x1: xOf(value),
          y1: baseY - boxHeight / 2,
          x2: xOf(value),
          y2: baseY + boxHeight / 2,
          color: theme.mutedColor,
          strokeWidth: 1.4,
          opacity: 0.65,
        }),
      );
    }

    // 箱体
    parts.push(
      renderPanel({
        x: xOf(stats.q1),
        y: baseY - boxHeight / 2,
        width: Math.max(2, xOf(stats.q3) - xOf(stats.q1)),
        height: boxHeight,
        radius: 4,
        fill: color,
        opacity: 0.3,
        stroke: color,
        strokeWidth: 1.4,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );

    // 中位线
    parts.push(
      renderLine({
        x1: xOf(stats.median),
        y1: baseY - boxHeight / 2,
        x2: xOf(stats.median),
        y2: baseY + boxHeight / 2,
        color,
        strokeWidth: 2.4,
      }),
    );

    // 离群点
    for (const value of entry.values) {
      if (value >= low && value <= high) continue;
      parts.push(
        renderDot({
          cx: xOf(value),
          cy: baseY,
          r: 3.4,
          fill: theme.mutedColor,
          opacity: 0.8,
        }),
      );
    }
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

export const boxPlotHorizontalDefinition: ChartDefinition<'BoxPlotHorizontal'> = {
  type: 'BoxPlotHorizontal',
  name: '横向箱线图',
  use: '多分类分布对比、离散程度与离群值',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
