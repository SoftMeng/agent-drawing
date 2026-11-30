import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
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

const BIN_COUNT = 8;

/** 直方图：数值分布按等宽区间分箱。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const values = data.items
    .map((item) => (typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : null))
    .filter((value): value is number => value !== null);
  if (values.length === 0) return '';

  const { theme, font } = options;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const binWidth = (max - min) / BIN_COUNT || 1;
  const bins = Array.from({ length: BIN_COUNT }, (_, index) => ({
    from: min + binWidth * index,
    to: min + binWidth * (index + 1),
    count: values.filter((value) => value >= min + binWidth * index && (value < min + binWidth * (index + 1) || index === BIN_COUNT - 1)).length,
  }));

  const scale = niceScale(0, Math.max(...bins.map((bin) => bin.count)));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.width / BIN_COUNT;
  const span = scale.max - scale.min || 1;

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];
  bins.forEach((bin, index) => {
    const height = plot.height * (bin.count / span);
    parts.push(
      renderPanel({
        x: plot.x + slot * index + 1,
        y: plot.y + plot.height - height,
        width: slot - 2,
        height: Math.max(1, height),
        radius: { tl: 3, tr: 3, br: 0, bl: 0 },
        fill: ctx.color(0),
        stroke: theme.primaryColor,
        strokeWidth: 1,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      bins.map((_, index) => plot.x + slot * (index + 0.5)),
      bins.map((bin) => formatTick(bin.from)),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const histogramDefinition: ChartDefinition<'Histogram'> = {
  type: 'Histogram',
  name: '直方图',
  use: '数值分布的集中程度与形态',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
