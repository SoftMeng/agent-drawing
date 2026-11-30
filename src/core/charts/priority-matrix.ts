import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderBottomAxis,
  renderRowAxis,
  type AxisStyle,
} from './axis-kit.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 象限名：按影响与成本的两半划分。 */
const QUADRANTS = [
  { label: '快速处理', x: -1, y: -1 },
  { label: '重点投入', x: -1, y: 1 },
  { label: '顺手优化', x: 1, y: -1 },
  { label: '谨慎投入', x: 1, y: 1 },
];

/** 优先级矩阵：横轴成本、纵轴影响，四象限给出行动建议。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const { theme, font } = options;
  const xs = items.map((item) => item.value!);
  const ys = items.map((item) => item.secondary!);
  const xScale = niceScale(Math.min(...xs, 0), Math.max(...xs, 0));
  const yScale = niceScale(Math.min(...ys, 0), Math.max(...ys, 0));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...yScale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const xSpan = xScale.max - xScale.min || 1;
  const ySpan = yScale.max - yScale.min || 1;
  const xOf = (value: number) => plot.x + plot.width * ((value - xScale.min) / xSpan);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - yScale.min) / ySpan);
  const zeroX = xOf((xScale.min + xScale.max) / 2);
  const zeroY = yOf((yScale.min + yScale.max) / 2);

  const parts: string[] = [ctx.title()];

  // 象限底色
  QUADRANTS.forEach((quadrant, index) => {
    const x = quadrant.x > 0 ? zeroX : plot.x;
    const width = Math.abs(quadrant.x > 0 ? plot.x + plot.width - zeroX : zeroX - plot.x);
    const y = quadrant.y > 0 ? plot.y : zeroY;
    const height = Math.abs(quadrant.y > 0 ? zeroY - plot.y : plot.y + plot.height - zeroY);
    parts.push(
      renderPanel({
        x,
        y,
        width,
        height,
        radius: 6,
        fill: tint(ctx.color(index % 6), 0.93),
        stroke: 'none',
      }),
    );
  });

  // 象限名贴在各自的外侧角落
  QUADRANTS.forEach((quadrant, index) => {
    const x = quadrant.x > 0 ? zeroX : plot.x;
    const width = Math.abs(quadrant.x > 0 ? plot.x + plot.width - zeroX : zeroX - plot.x);
    const right = quadrant.x > 0;
    const top = quadrant.y > 0;
    parts.push(
      renderTextBlock({
        lines: [quadrant.label],
        x: right ? x + width - 14 : x + 14,
        y: top ? plot.y + FONT.archItem + 10 : plot.y + plot.height - 12,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: tint(ctx.color(index % 6), 0.32),
        anchor: right ? 'end' : 'start',
        weight: 700,
      }),
    );
  });

  parts.push(
    renderLine({
      x1: zeroX,
      y1: plot.y,
      x2: zeroX,
      y2: plot.y + plot.height,
      color: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.4,
    }),
  );
  parts.push(
    renderLine({
      x1: plot.x,
      y1: zeroY,
      x2: plot.x + plot.width,
      y2: zeroY,
      color: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.4,
    }),
  );

  items.forEach((item, index) => {
    const color = ctx.color(index % 6);
    parts.push(
      renderDot({
        cx: xOf(item.value!),
        cy: yOf(item.secondary!),
        r: 6,
        fill: color,
        opacity: 0.85,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 90, FONT.axisLabel)],
        x: xOf(item.value!),
        y: yOf(item.secondary!) - 12,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: '#ffffff',
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: ['↑ 影响'],
      x: plot.x,
      y: plot.y - 10,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: style.ink,
      anchor: 'start',
      opacity: 0.7,
    }),
  );

  parts.push(renderBottomAxis(xScale, plot, style));
  parts.push(
    renderRowAxis(
      yScale.ticks.map((tick) => ({ y: yOf(tick), label: formatTick(tick) })),
      plot,
      style,
    ),
  );

  parts.push(
    renderTextBlock({
      lines: ['成本 →'],
      x: plot.x + plot.width,
      y: plot.y + plot.height + 34,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: style.ink,
      anchor: 'end',
      opacity: 0.7,
    }),
  );

  return parts.join('');
}

export const priorityMatrixDefinition: ChartDefinition<'PriorityMatrix'> = {
  type: 'PriorityMatrix',
  name: '优先级矩阵',
  use: '投入产出排序、资源分配、事项取舍',
  fields: 'items 的 value 为成本、secondary 为影响、label 为事项名',
  dataShape: 'items',
  render,
};
