import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { renderLegend } from './legend-kit.js';
import { formatTick, niceScale } from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 点图：一行一个分类，行内是各系列的点。
 * 点的位置即数值，跨度线说明该分类的取值范围。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;

  const categories: string[] = [];
  const series: string[] = [];
  for (const item of items) {
    const category = item.label.trim();
    const name = item.group?.trim() || '数值';
    if (!categories.includes(category)) categories.push(category);
    if (!series.includes(name)) series.push(name);
  }
  if (categories.length === 0) return '';

  const scale = niceScale(
    Math.min(...items.map((item) => item.value!)),
    Math.max(...items.map((item) => item.value!)),
  );
  const colorOf = new Map(series.map((name, index) => [name, ctx.color(index % 6)]));
  const valueOf = (category: string, name: string) =>
    items.find((item) => item.label.trim() === category && (item.group?.trim() || '数值') === name)
      ?.value ?? 0;

  const labelWidth = Math.min(
    200,
    Math.max(...categories.map((category) => measureText(category, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  // 行高封顶并整体居中
  const rowHeight = Math.min(84, ctx.area.height / categories.length);
  const rowsHeight = rowHeight * categories.length;
  const listTop = ctx.area.y + (ctx.area.height - rowsHeight) / 2;
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [
    ctx.title(),
    renderLegend(
      series.map((name) => ({ label: name, color: colorOf.get(name)! })),
      { x: ctx.area.x, y: ctx.area.y - 30, font, ink: theme.mutedColor },
    ),
  ];

  categories.forEach((category, categoryIndex) => {
    const y = listTop + rowHeight * categoryIndex + rowHeight / 2;

    parts.push(
      renderTextBlock({
        lines: [truncateText(category, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    const values = series.map((name) => valueOf(category, name)).filter((value) => value !== 0);
    if (values.length > 1) {
      const from = Math.min(...values);
      const to = Math.max(...values);
      parts.push(
        renderLine({
          x1: xOf(from),
          y1: y,
          x2: xOf(to),
          y2: y,
          color: theme.mutedColor,
          strokeWidth: 1.5,
          opacity: 0.4,
        }),
      );
    }

    for (const name of series) {
      const value = valueOf(category, name);
      if (value === 0) continue;
      parts.push(
        renderDot({
          cx: xOf(value),
          cy: y,
          r: 5.5,
          fill: colorOf.get(name)!,
          stroke: theme.backgroundColor,
          strokeWidth: 1.5,
        }),
      );
    }
  });

  // 底轴
  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: listTop + rowsHeight + FONT.axisLabel * 1.5,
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

export const dotPlotDefinition: ChartDefinition<'DotPlot'> = {
  type: 'DotPlot',
  name: '点图',
  use: '多组数值对比、分布位置、差异微读',
  fields: 'items 的 label 为分类、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
