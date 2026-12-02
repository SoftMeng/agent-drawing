import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { niceScale, plotFrame, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 人口金字塔：左右两侧的人口分布对照。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const sides = [...new Set(items.map((item) => item.group ?? '总体'))];
  const rows = [...new Set(items.map((item) => item.label))];
  const max = Math.max(...items.map((item) => Math.abs(item.value!)), 1);
  const scale = niceScale(0, max);
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...rows.map((row) => ctx.metrics.width(row, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const half = plot.width / 2;
  const zero = plot.x + half;
  // 中缝留给年龄标签，两侧条形不压字
  const centerGap = Math.max(56, ctx.metrics.width('31-45', FONT.axisLabel) + 16);
  const span = scale.max - scale.min || 1;
  const barHeight = Math.min(22, (plot.height / Math.max(1, rows.length)) * 0.6);

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  rows.forEach((row, rowIndex) => {
    const y = plot.y + (plot.height / Math.max(1, rows.length)) * (rowIndex + 0.5) - barHeight / 2;
    sides.forEach((side, sideIndex) => {
      const item = items.find((entry) => entry.label === row && (entry.group ?? '总体') === side);
      if (!item) return;
      const width = (Math.abs(item.value!) / span) * (half - centerGap / 2);
      const left = sideIndex === 0;
      const x = left ? zero - centerGap / 2 - width : zero + centerGap / 2;
      parts.push(
        renderPanel({
          x,
          y,
          width: Math.max(2, width),
          height: barHeight,
          radius: 3,
          fill: ctx.color(sideIndex % 6),
          stroke: 'none',
          opacity: 0.88,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [truncateText(String(item.value!), 90, FONT.archItem)],
          x: left ? x - 6 : x + width + 6,
          y: y + barHeight / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: left ? 'end' : 'start',
        }),
      );
    });
    parts.push(
      renderTextBlock({
        lines: [row],
        x: zero,
        y: y + barHeight / 2 + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'middle',
        opacity: 0.85,
        halo: DIAGRAM.markHalo,
      }),
    );
  });

  // 两侧的标题
  sides.forEach((side, index) => {
    parts.push(
      renderTextBlock({
        lines: [side],
        x: index === 0 ? plot.x : plot.x + plot.width,
        y: plot.y - 8,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: ctx.color(index % 6),
        anchor: index === 0 ? 'start' : 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const populationPyramidDefinition: ChartDefinition<'PopulationPyramid'> = {
  type: 'PopulationPyramid',
  name: '人口金字塔',
  use: '人口结构、年龄分布、性别对比',
  fields: 'items 的 label 为年龄段、group 为左右两侧、value 为人数',
  dataShape: 'items',
  render,
};
