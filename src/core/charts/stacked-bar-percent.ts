import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { centeredRowTop, plotFrame, renderRowAxis, type AxisStyle } from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 百分比堆叠条：每行归一到 100%，看构成比例。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.label.trim()))];
  const series = [...new Set(items.map((item) => item.group?.trim() || '数值'))];
  const valueOf = (name: string, category: string) =>
    items.find((item) => item.label.trim() === category && (item.group?.trim() || '数值') === name)
      ?.value ?? 0;

  const totals = categories.map((category) =>
    series.reduce((sum, name) => sum + valueOf(name, category), 0),
  );
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...categories.map((category) => ctx.metrics.width(category, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const barHeight = Math.min(46, plot.height / Math.max(1, categories.length) * 0.56);
  // 行距有上限：条目少时不该拉成稀疏长条
  const slot = Math.min(plot.height / Math.max(1, categories.length), barHeight * 1.6);

  const parts: string[] = [ctx.title()];

  const rowTop = centeredRowTop(plot, categories.length, slot);
  categories.forEach((category, rowIndex) => {
    const y = rowTop + slot * rowIndex + (slot - barHeight) / 2;
    const total = totals[rowIndex] ?? 0;
    let cursor = plot.x;
    series.forEach((name, seriesIndex) => {
      const ratio = total > 0 ? valueOf(name, category) / total : 0;
      const width = ratio * plot.width;
      const color = ctx.color(seriesIndex % 6);
      parts.push(
        renderPanel({
          x: cursor,
          y,
          width: Math.max(0, width),
          height: barHeight,
          radius: 3,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          opacity: 0.9,
        }),
      );
      if (width > 40) {
        parts.push(
          renderTextBlock({
            lines: [`${Math.round(ratio * 100)}%`],
            x: cursor + 6,
            y: y + barHeight / 2 + FONT.axisLabel * 0.34,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.markInk,
            anchor: 'start',
            weight: 600,
          }),
        );
      }
      cursor += width;
    });
  });

  parts.push(
    renderRowAxis(
      categories.map((category, index) => ({
        y: rowTop + slot * (index + 0.5),
        label: category,
      })),
      plot,
      style,
    ),
  );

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

export const stackedBarPercentDefinition: ChartDefinition<'StackedBarPercent'> = {
  type: 'StackedBarPercent',
  name: '百分比堆叠条',
  use: '构成占比对照、结构差异',
  fields: 'items 的 label 为分类、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
