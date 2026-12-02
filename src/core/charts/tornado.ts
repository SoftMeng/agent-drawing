import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import {
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 龙卷风图：正负两侧并排，比较影响的大小。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group ?? item.label))];
  const rows = groups.map((group) => ({
    group,
    items: items.filter((item) => (item.group ?? item.label) === group),
  }));

  const bounds = items.map((item) => item.value!);
  const scale = niceScale(Math.min(0, ...bounds), Math.max(0, ...bounds));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...rows.map((row) => ctx.metrics.width(row.group, FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.height / Math.max(1, rows.length);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - scale.min) / span);
  const zero = xOf(0);

  const parts: string[] = [ctx.title(), renderBottomAxis(scale, plot, style)];

  rows.forEach((row, rowIndex) => {
    const negative = row.items.filter((item) => (item.value ?? 0) < 0);
    const positive = row.items.filter((item) => (item.value ?? 0) >= 0);
    const barHeight = Math.min(30, slot * 0.2);
    const centerY = plot.y + slot * (rowIndex + 0.5);
    const stack = (list: typeof row.items, left: boolean) => {
      const total = list.length * (barHeight + 6) - 6;
      let cursor = centerY - total / 2;
      for (const item of list) {
        const end = xOf(item.value!);
        const x = left ? end : zero;
        const width = Math.abs(end - zero);
        const color = left ? theme.dangerColor : ctx.color(0);

        parts.push(
          renderPanel({
            x,
            y: cursor,
            width: Math.max(2, width),
            height: barHeight,
            radius: 4,
            fill: color,
            stroke: 'none',
            opacity: 0.85,
          }),
        );

        const textWidth = ctx.metrics.width(item.label, FONT.archItem);
        const inside = width > textWidth + 16;
        parts.push(
          renderTextBlock({
            lines: [truncateText(item.label, inside ? width - 16 : 160, FONT.archItem)],
            x: inside ? (left ? x + 8 : x + width - 8) : (left ? x - 8 : x + width + 8),
            y: cursor + barHeight / 2 + FONT.archItem * 0.34,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: inside ? DIAGRAM.markInk : theme.mutedColor,
            anchor: inside ? (left ? 'start' : 'end') : left ? 'end' : 'start',
            weight: 600,
          }),
        );
        cursor += barHeight + 6;
      }
    };
    stack(negative, true);
    stack(positive, false);
  });

  parts.push(
    renderRowAxis(
      rows.map((row, index) => ({ y: plot.y + slot * (index + 0.5), label: row.group })),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const tornadoDefinition: ChartDefinition<'Tornado'> = {
  type: 'Tornado',
  name: '龙卷风图',
  use: '正负因素对比、影响大小排序、敏感性分析',
  fields: 'items 的 group 为分类、value 为数值（可正可负）',
  dataShape: 'items',
  render,
};
