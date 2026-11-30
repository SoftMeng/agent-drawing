import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderBottomAxis,
  type AxisStyle,
} from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 散点带：同一分类的样本铺在一条数轴上，位置即取值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const scale = niceScale(Math.min(...values), Math.max(...values));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const labelWidth =
    Math.max(
      ...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel)),
      ...groups.map((group) => measureText(group, FONT.axisLabel)),
    ) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);

  // 抖动按索引取确定性偏移，同值不重叠
  const rowHeight = plot.height / Math.max(1, groups.length);

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  groups.forEach((group, groupIndex) => {
    const baseY = plot.y + rowHeight * (groupIndex + 0.5);
    const members = items.filter((item) => (item.group ?? item.label) === group);
    members.forEach((item, index) => {
      const jitter = ((index % 5) - 2) * Math.min(7, rowHeight * 0.16);
      parts.push(
        renderDot({
          cx: xOf(item.value!),
          cy: baseY + jitter,
          r: 5,
          fill: ctx.color(groupIndex % 6),
          opacity: 0.55,
          stroke: theme.backgroundColor,
          strokeWidth: 1,
        }),
      );
    });
    parts.push(
      renderTextBlock({
        lines: [group],
        x: plot.x - 16,
        y: baseY + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: style.ink,
        anchor: 'end',
        opacity: 0.78,
      }),
    );
  });

  return parts.join('');
}

export const stripPlotDefinition: ChartDefinition<'StripPlot'> = {
  type: 'StripPlot',
  name: '散点带图',
  use: '样本分布、离散程度、异常值观察',
  fields: 'items 的 group 为分组、value 为数值',
  dataShape: 'items',
  render,
};
