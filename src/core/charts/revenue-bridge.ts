import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 营收桥：从期初走到期末，每根柱是一次增减。
 * 钱是怎么涨上去的（或掉下去的），一段段说清。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 2) return '';

  const { theme, font } = ctx.options;
  const labelBand = FONT.archItem * 2.4;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand;
  const step = ctx.area.width / items.length;
  const barWidth = Math.min(step * 0.62, 92);

  // 逐项累加，首项为期初、末项为期末
  const bars: { label: string; start: number; end: number; value: number; kind: 'base' | 'delta' | 'total' }[] = [];
  let running = 0;
  items.forEach((item, index) => {
    const value = item.value!;
    const isFirst = index === 0;
    const isLast = index === items.length - 1;
    if (isFirst) {
      bars.push({ label: item.label, start: 0, end: value, value, kind: 'base' });
      running = value;
    } else if (isLast) {
      bars.push({ label: item.label, start: 0, end: running, value: running, kind: 'total' });
    } else {
      bars.push({ label: item.label, start: running, end: running + value, value, kind: 'delta' });
      running += value;
    }
  });

  const maxValue = Math.max(...bars.flatMap((bar) => [bar.start, bar.end]), 1);
  const minValue = Math.min(...bars.flatMap((bar) => [bar.start, bar.end]), 0);
  const span = Math.max(maxValue - minValue, 1e-9);
  const toY = (value: number): number => plotTop + plotHeight - ((value - minValue) / span) * plotHeight;

  const parts: string[] = [ctx.title()];

  bars.forEach((bar, index) => {
    const x = ctx.area.x + step * index + (step - barWidth) / 2;
    const top = toY(Math.max(bar.start, bar.end));
    const bottom = toY(Math.min(bar.start, bar.end));
    const height = Math.max(3, bottom - top);
    const color =
      bar.kind === 'delta'
        ? bar.value >= 0
          ? theme.primaryColor
          : theme.dangerColor
        : ctx.color(0);

    parts.push(
      renderPanel({
        x,
        y: top,
        width: barWidth,
        height,
        radius: 5,
        fill: color,
        stroke: 'none',
        opacity: bar.kind === 'delta' ? 0.85 : 0.95,
      }),
      renderTextBlock({
        lines: [`${bar.value > 0 && bar.kind === 'delta' ? '+' : ''}${Math.round(bar.value)}`],
        x: x + barWidth / 2,
        y: top - 8,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: bar.kind === 'delta' && bar.value < 0 ? theme.dangerColor : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(bar.label, step - 12, FONT.archItem)],
        x: x + barWidth / 2,
        y: ctx.area.y + ctx.area.height - 6,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        opacity: 0.85,
      }),
    );

    // 连接线：上一根的终点水平延伸到下一根
    const next = bars[index + 1];
    if (next) {
      const connectorY = toY(bar.end);
      const fromX = x + barWidth;
      const toX = ctx.area.x + step * (index + 1) + (step - barWidth) / 2;
      parts.push(
        renderPanel({
          x: fromX,
          y: connectorY - 0.5,
          width: toX - fromX,
          height: 1,
          radius: 0,
          fill: theme.mutedColor,
          stroke: 'none',
          opacity: 0.5,
        }),
      );
    }
  });

  return parts.join('');
}

export const revenueBridgeDefinition: ChartDefinition<'RevenueBridge'> = {
  type: 'RevenueBridge',
  name: '营收桥',
  use: '营收拆解、增量归因、期间桥接',
  fields: 'items：首项为期初金额、末项为期末金额、中间各项为增减额',
  dataShape: 'items',
  render,
};
