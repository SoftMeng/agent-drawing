import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import {
  formatTick,
  niceScale,
  plotFrame,
  renderCategoryAxis,
  renderValueAxis,
  type AxisStyle,
} from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE } from '../design/tokens.js';

/** K 线图：每期四个数依次是开、高、低、收。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const periods = [...new Set(items.map((item) => item.group?.trim() || '第1期'))];
  const candles = periods.map((period) => {
    const values = items
      .filter((item) => (item.group?.trim() || '第1期') === period)
      .map((item) => item.value!);
    const open = values[0] ?? 0;
    const high = values[1] ?? Math.max(open, 0);
    const low = values[2] ?? Math.min(open, 0);
    const close = values[3] ?? open;
    return { period, open, close, high, low };
  });

  const scale = niceScale(
    Math.min(...candles.map((candle) => candle.low)),
    Math.max(...candles.map((candle) => candle.high)),
  );
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };
  const labelWidth =
    Math.max(...scale.ticks.map((tick) => measureText(formatTick(tick), FONT.axisLabel))) + SPACE.md;
  const plot = plotFrame(ctx.area, labelWidth, FONT.axisLabel * 2.6);
  const slot = plot.width / Math.max(1, candles.length);
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  candles.forEach((candle, index) => {
    const x = plot.x + slot * (index + 0.5);
    const bodyWidth = Math.min(24, slot * 0.42);
    const rising = candle.close >= candle.open;
    const color = rising ? ctx.color(0) : theme.dangerColor;

    parts.push(
      renderLine({
        x1: x,
        y1: yOf(candle.high),
        x2: x,
        y2: yOf(candle.low),
        color,
        strokeWidth: 1.4,
      }),
    );
    const top = yOf(Math.max(candle.open, candle.close));
    const bottom = yOf(Math.min(candle.open, candle.close));
    parts.push(
      renderPanel({
        x: x - bodyWidth / 2,
        y: top,
        width: bodyWidth,
        height: Math.max(1.5, bottom - top),
        radius: 1,
        fill: color,
        stroke: 'none',
        opacity: 0.88,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      candles.map((_, index) => plot.x + slot * (index + 0.5)),
      candles.map((candle) => candle.period),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const klineDefinition: ChartDefinition<'Kline'> = {
  type: 'Kline',
  name: 'K 线图',
  use: '行情走势、开高低收、逐期对比',
  fields: 'items 的 group 为周期，同组四项依次是开、高、低、收',
  dataShape: 'items',
  render,
};
