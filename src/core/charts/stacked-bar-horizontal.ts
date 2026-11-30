import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import {
  centeredRowTop,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 横向堆叠条形图：每个分类一行，系列在行内堆叠。 */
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
  const scale = niceScale(0, Math.max(...totals, 1));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...categories.map((category) => measureText(category, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const barHeight = Math.min(46, plot.height / Math.max(1, categories.length) * 0.56);
  // 行距有上限：条目少时不该拉成稀疏长条
  const slot = Math.min(plot.height / Math.max(1, categories.length), barHeight * 1.6);
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  const rowTop = centeredRowTop(plot, categories.length, slot);
  categories.forEach((category, rowIndex) => {
    const y = rowTop + slot * rowIndex + (slot - barHeight) / 2;
    let cursor = plot.x;
    series.forEach((name, seriesIndex) => {
      const value = valueOf(name, category);
      const width = (value / span) * plot.width;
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
      if (width > 34) {
        parts.push(
          renderTextBlock({
            lines: [String(Math.round(value))],
            x: cursor + 6,
            y: y + barHeight / 2 + FONT.axisLabel * 0.34,
            fontSize: FONT.axisLabel,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: '#ffffff',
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

  // 图例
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

export const stackedBarHorizontalDefinition: ChartDefinition<'StackedBarHorizontal'> = {
  type: 'StackedBarHorizontal',
  name: '横向堆叠条形图',
  use: '构成对比、多项占比横看',
  fields: 'items 的 label 为分类、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
