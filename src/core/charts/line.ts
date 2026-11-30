import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';
import { isEmphasized } from '../layout/resolve.js';

/** 折线图：横轴为条目，纵轴为数值。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
  const scale = niceScale(Math.min(...values), Math.max(...values));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const step = plot.width / items.length;
  const span = scale.max - scale.min || 1;
  const points = items.map((item, index) => ({
    x: plot.x + step * (index + 0.5),
    y: plot.y + plot.height * (1 - (values[index]! - scale.min) / span),
    item,
  }));

  const color = theme.primaryColor;
  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  if (points.length > 1) {
    parts.push(
      renderPolyline(
        points.map((point) => ({ x: point.x, y: point.y })),
        {
          color,
          strokeWidth: 2,
          handDrawn: options.isHandDrawn,
          seed: options.seed,
          sharp: true,
        },
      ),
    );
  }

  for (const point of points) {
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r: options.isHandDrawn ? 4.5 : 4,
        fill: theme.backgroundColor,
        stroke: color,
        strokeWidth: 2,
      }),
    );
  }

  // 只标注首末与强调项，其余交给坐标读数
  const marked = new Set<number>([0, points.length - 1]);
  items.forEach((item, index) => {
    if (isEmphasized(hints, item.id)) marked.add(index);
  });
  for (const index of marked) {
    const point = points[index];
    if (!point) continue;
    parts.push(
      renderTextBlock({
        lines: [formatTick(values[index]!)],
        x: point.x,
        y: point.y - 14,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: color,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  parts.push(
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const lineDefinition: ChartDefinition<'Line'> = {
  type: 'Line',
  name: '折线图',
  use: '数值随时间或顺序变化的趋势',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
