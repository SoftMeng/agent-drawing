import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import { niceScale } from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 多系列雷达图：group 为系列，label 为维度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 3) return '';

  const { theme, font } = options;
  const dimensions = [...new Set(items.map((item) => item.label.trim()))];
  const series = [...new Set(items.map((item) => item.group?.trim() || '当前'))];
  const valueOf = (name: string, dimension: string) =>
    items.find((item) => item.label.trim() === dimension && (item.group?.trim() || '当前') === name)
      ?.value ?? 0;

  const values = items.map((item) => item.value!);
  const scale = niceScale(Math.min(...values, 0), Math.max(...values));
  const center = { x: ctx.area.x + ctx.area.width / 2, y: ctx.area.y + ctx.area.height / 2 };
  const labelRoom = Math.max(
    ...dimensions.map((dimension) => measureText(dimension, FONT.axisLabel)),
  );
  const radius = Math.min(ctx.area.width / 2 - labelRoom - SPACE.md, ctx.area.height / 2 - FONT.axisLabel * 3);
  const span = scale.max - scale.min || 1;

  const angleOf = (index: number) => (index / dimensions.length) * Math.PI * 2 - Math.PI / 2;
  const pointAt = (index: number, value: number) => {
    const angle = angleOf(index);
    const r = radius * ((value - scale.min) / span);
    return { x: center.x + Math.cos(angle) * r, y: center.y + Math.sin(angle) * r };
  };

  const parts: string[] = [ctx.title()];

  for (const ratio of [0.25, 0.5, 0.75, 1]) {
    parts.push(
      renderPolygon({
        points: dimensions.map((_, index) => {
          const angle = angleOf(index);
          return {
            x: center.x + Math.cos(angle) * radius * ratio,
            y: center.y + Math.sin(angle) * radius * ratio,
          };
        }),
        fill: 'none',
        stroke: theme.primaryColor,
        strokeWidth: 1,
        opacity: 0.12,
      }),
    );
  }

  series.forEach((name, seriesIndex) => {
    const color = ctx.color(seriesIndex % 6);
    parts.push(
      renderPolygon({
        points: dimensions.map((dimension, index) => pointAt(index, valueOf(name, dimension))),
        fill: color,
        stroke: color,
        strokeWidth: 1.6,
        opacity: 0.22,
      }),
    );
  });

  dimensions.forEach((dimension, index) => {
    const angle = angleOf(index);
    const x = center.x + Math.cos(angle) * (radius + 20);
    const y = center.y + Math.sin(angle) * (radius + 20);
    parts.push(
      renderTextBlock({
        lines: [dimension],
        x,
        y: y + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: Math.abs(Math.cos(angle)) < 0.3 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end',
      }),
    );
  });

  series.forEach((name, index) => {
    const x = ctx.area.x + ctx.area.width - (series.length - index) * 100;
    parts.push(
      renderTextBlock({
        lines: [`■ ${name}`],
        x,
        y: ctx.area.y - 42,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: ctx.color(index % 6),
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const multiRadarDefinition: ChartDefinition<'MultiRadar'> = {
  type: 'MultiRadar',
  name: '多系列雷达图',
  use: '多对象多维度对比、能力画像',
  fields: 'items 的 label 为维度、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
