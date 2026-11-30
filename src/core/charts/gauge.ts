import type { ChartContext, ChartDefinition } from './definition.js';
import { renderArcPath } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale } from './axis-kit.js';
import { FONT } from '../design/tokens.js';

/** 仪表盘：单个指标在满量程中的位置。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const item = data.items.find((entry) => typeof entry.value === 'number');
  if (!item) return '';

  const { theme, font } = options;
  const value = item.value!;
  const max = Math.max(...data.items.map((entry) => entry.value ?? 0), value, 1);
  const scale = niceScale(0, max);
  const ratio = Math.max(0, Math.min(1, value / (scale.max || 1)));

  const center = { x: ctx.area.x + ctx.area.width / 2, y: ctx.area.y + ctx.area.height * 0.62 };
  const radius = Math.min(ctx.area.width * 0.42, ctx.area.height * 0.62);

  const parts: string[] = [
    ctx.title(),
    renderArcPath({
      cx: center.x,
      cy: center.y,
      rx: radius,
      ry: radius,
      startAngle: 180,
      endAngle: 360,
      color: theme.primaryColor,
      strokeWidth: 14,
      opacity: 0.16,
    }),
    renderArcPath({
      cx: center.x,
      cy: center.y,
      rx: radius,
      ry: radius,
      startAngle: 180,
      endAngle: 180 + 180 * ratio,
      color: theme.primaryColor,
      strokeWidth: 14,
    }),
    renderTextBlock({
      lines: [String(Math.round(value))],
      x: center.x,
      y: center.y - 8,
      fontSize: 44,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.primaryColor,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: [item.label],
      x: center.x,
      y: center.y + 26,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'middle',
    }),
  ];

  return parts.join('');
}

export const gaugeDefinition: ChartDefinition<'Gauge'> = {
  type: 'Gauge',
  name: '仪表盘',
  use: '单个关键指标的完成度',
  fields: 'items[0] 携带 value 数值',
  dataShape: 'items',
  render,
};
