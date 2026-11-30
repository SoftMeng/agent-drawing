import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderPolygon } from '../primitives/polygon.js';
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

/** 面积图：折线与基线围成的色块，强调量级随顺序的变化。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font } = options;
  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
  const scale = niceScale(Math.min(...values, 0), Math.max(...values));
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
  const points = items.map((_, index) => ({
    x: plot.x + step * (index + 0.5),
    y: plot.y + plot.height * (1 - (values[index]! - scale.min) / span),
  }));

  const color = theme.primaryColor;
  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderPolygon({
      points: [
        { x: points[0]!.x, y: plot.y + plot.height },
        ...points,
        { x: points[points.length - 1]!.x, y: plot.y + plot.height },
      ],
      fill: color,
      opacity: 0.14,
    }),
  ];

  if (points.length > 1) {
    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 2,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
        sharp: true,
      }),
    );
  }

  const last = points[points.length - 1];
  if (last) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(values[values.length - 1]!)],
        x: last.x,
        y: last.y - 14,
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

export const areaDefinition: ChartDefinition<'Area'> = {
  type: 'Area',
  name: '面积图',
  use: '数值随顺序变化的量级与构成',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
