import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { boxStats, density, swarmOffsets } from './dist-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 雨云图：一行一个分类，上半是云的密度形状，中间是箱线，中间下方是雨点。
 * 分布形状、区间与原始观测同时在场。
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
    170,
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
    const cloudHeight = Math.min(slot * 0.34, 44);
    const stats = boxStats(entry.values);
    const curve = density(entry.values, 48, { min: scale.min, max: scale.max });
    const peak = Math.max(...curve.map((point) => point.weight), 1e-6);

    // 云：密度形状向上隆起
    const cloud = curve.map((point) => ({
      x: xOf(point.value),
      y: baseY - (point.weight / peak) * cloudHeight,
    }));
    parts.push(
      renderPolygon({
        points: [...cloud, { x: cloud[cloud.length - 1]!.x, y: baseY }, { x: cloud[0]!.x, y: baseY }],
        fill: color,
        stroke: 'none',
        opacity: 0.34,
      }),
    );

    // 箱：四分位区间与中位线
    parts.push(
      renderLine({
        x1: xOf(stats.q1),
        y1: baseY,
        x2: xOf(stats.q3),
        y2: baseY,
        color,
        strokeWidth: 4,
        opacity: 0.75,
      }),
    );
    parts.push(
      renderLine({
        x1: xOf(stats.median),
        y1: baseY - 6,
        x2: xOf(stats.median),
        y2: baseY + 6,
        color,
        strokeWidth: 2,
      }),
    );

    // 雨：原始观测抖动排布
    const sorted = [...entry.values].sort((a, b) => a - b);
    const offsets = swarmOffsets(sorted, 3.4);
    sorted.forEach((value, pointIndex) => {
      parts.push(
        renderDot({
          cx: xOf(value),
          cy: baseY + 14 + offsets[pointIndex]!,
          r: 3.2,
          fill: color,
          opacity: 0.85,
        }),
      );
    });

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

export const raincloudDefinition: ChartDefinition<'Raincloud'> = {
  type: 'Raincloud',
  name: '雨云图',
  use: '分布形状与原始观测并看、样本量差异',
  fields: 'items 的 group 为分类、value 为数值',
  dataShape: 'items',
  render,
};
