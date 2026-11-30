import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderLegend } from './legend-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 区间面积图：每个类别一段上下界之间的色带，系列之间可叠也可并列。
 * 用来看「区间随时间怎么变」，比单纯的折线多一层上下文的余地。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories: string[] = [];
  const seriesNames: string[] = [];
  for (const item of items) {
    const category = item.label.trim();
    const series = item.group?.trim() || '区间';
    if (!categories.includes(category)) categories.push(category);
    if (!seriesNames.includes(series)) seriesNames.push(series);
  }
  if (categories.length === 0) return '';

  const bounds = items.flatMap((item) => [item.value!, item.secondary ?? item.value!]);
  const scale = niceScale(Math.min(...bounds), Math.max(...bounds));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const legendHeight = seriesNames.length > 1 ? 34 : 0;
  const plot = {
    x: ctx.area.x,
    y: ctx.area.y + legendHeight,
    width: ctx.area.width,
    height: ctx.area.height - legendHeight - FONT.axisLabel * 2.6,
  };
  const slot = plot.width / categories.length;
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title()];
  if (seriesNames.length > 1) {
    parts.push(
      renderLegend(
        seriesNames.map((name, index) => ({ label: name, color: ctx.color(index % 6) })),
        { x: ctx.area.x, y: ctx.area.y - 22, font, ink: theme.mutedColor, metrics: ctx.metrics },
      ),
    );
  }
  parts.push(renderValueAxis(scale, plot, style));

  seriesNames.forEach((series, seriesIndex) => {
    const color = ctx.color(seriesIndex % 6);

    categories.forEach((category, categoryIndex) => {
      const item = items.find(
        (entry) => entry.label.trim() === category && (entry.group?.trim() || '区间') === series,
      );
      if (!item) return;
      const high = item.value!;
      const low = item.secondary ?? item.value!;
      // 同一分类下各系列并排：色带各占一段，互不遮挡
      const bandWidth = (slot * 0.78) / seriesNames.length;
      const centerX =
        plot.x + slot * (categoryIndex + 0.5) - (seriesNames.length * bandWidth) / 2 +
        bandWidth * (seriesIndex + 0.5);
      const halfWidth = bandWidth / 2;

      parts.push(
        renderPolygon({
          points: [
            { x: centerX - halfWidth, y: yOf(high) },
            { x: centerX + halfWidth, y: yOf(high) },
            { x: centerX + halfWidth, y: yOf(low) },
            { x: centerX - halfWidth, y: yOf(low) },
          ],
          fill: color,
          stroke: 'none',
          opacity: 0.34,
        }),
      );
    });
  });

  categories.forEach((category, index) => {
    parts.push(
      renderTextBlock({
        lines: [category],
        x: plot.x + slot * (index + 0.5),
        y: plot.y + plot.height + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.78,
      }),
    );
  });

  return parts.join('');
}

export const areaRangeDefinition: ChartDefinition<'AreaRange'> = {
  type: 'AreaRange',
  name: '区间面积图',
  use: '带上下界的区间走势、目标带与实际带对照',
  fields: 'items 的 label 为横轴分类、group 为系列、value 为上界、secondary 为下界',
  dataShape: 'items',
  render,
};
