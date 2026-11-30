import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 迷你趋势卡：一张卡里放一条走势线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const gap = 24;
  const groupCount = Math.max(1, new Set(items.map((item) => item.group?.trim() || '整体')).size);
  const cardWidth = (ctx.area.width - gap * (groupCount - 1)) / groupCount;
  const cardHeight = Math.min(ctx.area.height, 180);
  const top = ctx.area.y + (ctx.area.height - cardHeight) / 2;

  const parts: string[] = [ctx.title()];

  // 每张卡 = 一个分组，卡内走势是该组自己的序列
  const groups = [...new Set(items.map((item) => item.group?.trim() || '整体'))];
  const seriesOf = (group: string) =>
    items.filter((item) => (item.group?.trim() || '整体') === group).map((item) => item.value!);

  groups.forEach((group, index) => {
    const x = ctx.area.x + index * (cardWidth + gap);
    const color = ctx.color(index % 6);
    const series = seriesOf(group);
    const last = series[series.length - 1] ?? 0;

    parts.push(
      renderPanel({
        x,
        y: top,
        width: cardWidth,
        height: cardHeight,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [truncateText(group, cardWidth - 32, FONT.archItem)],
        x: x + 16,
        y: top + 28,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [String(last)],
        x: x + 16,
        y: top + 68,
        fontSize: FONT.nodeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
      }),
    );

    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const plotLeft = x + 16;
    const plotWidth = cardWidth - 32;
    const plotTop = top + 84;
    const plotHeight = Math.max(18, cardHeight - 108);
    const points = series.map((value, pointIndex) => ({
      x: plotLeft + (plotWidth * pointIndex) / Math.max(1, series.length - 1),
      y: plotTop + plotHeight * (1 - (value - min) / span),
    }));
    if (points.length > 1) {
      parts.push(
        renderPolyline(points, {
          color,
          strokeWidth: 2,
          handDrawn: options.isHandDrawn,
          seed: options.seed + index,
        }),
      );
    }
  });

  return parts.join('');
}

export const sparklineDefinition: ChartDefinition<'Sparkline'> = {
  type: 'Sparkline',
  name: '迷你趋势卡',
  use: '指标概览、卡片内嵌走势、轻量对比',
  fields: 'items 携带 value 数值（按顺序成趋势）',
  dataShape: 'items',
  render,
};
