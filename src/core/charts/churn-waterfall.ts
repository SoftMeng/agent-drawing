import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 流失瀑布：从期初用户一段段扣到期末，扣在哪写在哪。
 * 流失归因、减员拆解、退订原因逐条看清。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 2) return '';

  const { theme, font } = ctx.options;
  const labelBand = FONT.archItem * 2.4;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand;
  const step = ctx.area.width / items.length;
  const barWidth = Math.min(step * 0.6, 88);

  // 首项为期初，其余为流失原因，末项为剩余
  const bars: { label: string; start: number; end: number; value: number; kind: 'base' | 'drop' | 'rest' }[] = [];
  let running = 0;
  items.forEach((item, index) => {
    const value = item.value!;
    if (index === 0) {
      bars.push({ label: item.label, start: 0, end: value, value, kind: 'base' });
      running = value;
    } else if (index === items.length - 1) {
      bars.push({ label: item.label, start: 0, end: running, value: running, kind: 'rest' });
    } else {
      bars.push({ label: item.label, start: running, end: running - value, value, kind: 'drop' });
      running -= value;
    }
  });

  const maxValue = Math.max(...bars.flatMap((bar) => [bar.start, bar.end]), 1);
  const toY = (value: number): number => plotTop + plotHeight - (value / maxValue) * plotHeight;

  const parts: string[] = [ctx.title()];

  bars.forEach((bar, index) => {
    const x = ctx.area.x + step * index + (step - barWidth) / 2;
    const top = toY(Math.max(bar.start, bar.end));
    const bottom = toY(Math.min(bar.start, bar.end));
    const height = Math.max(3, bottom - top);
    const color = bar.kind === 'drop' ? theme.dangerColor : ctx.color(0);

    parts.push(
      renderPanel({
        x,
        y: top,
        width: barWidth,
        height,
        radius: 5,
        fill: color,
        stroke: 'none',
        opacity: bar.kind === 'drop' ? 0.8 : 0.95,
      }),
      renderTextBlock({
        lines: [bar.kind === 'drop' ? `-${Math.round(bar.value)}` : String(Math.round(bar.value))],
        x: x + barWidth / 2,
        y: top - 8,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: bar.kind === 'drop' ? theme.dangerColor : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(bar.label, step - 10, FONT.archItem)],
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

export const churnWaterfallDefinition: ChartDefinition<'ChurnWaterfall'> = {
  type: 'ChurnWaterfall',
  name: '流失瀑布',
  use: '流失归因、减员拆解、退订原因',
  fields: 'items：首项为期初用户数、末项为剩余、其余各项为流失人数',
  dataShape: 'items',
  render,
};
