import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderBand } from './finance-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 冷链温控：各运输段温度折线 + 共同安全区间带，超温点标红。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const legs = [...new Set(items.map((item) => item.group?.trim() || '运输段'))];
  const times = [...new Set(items.map((item) => item.label.trim()))];
  const upper = items.map((item) => item.secondary ?? 8);
  const lower = items.map((item) => item.duration ?? 0);
  const scale = niceScale(Math.min(...items.map((item) => item.value ?? 0), ...lower), Math.max(...items.map((item) => item.value ?? 0), ...upper));
  const style: AxisStyle = {
    font: options.font,
    line: DIAGRAM.connector,
    ink: DIAGRAM.cardDescInk,
    labelSize: FONT.axisLabel,
  };
  const plot = plotFrame(ctx.area, 52, FONT.axisLabel * 2.4);
  const step = plot.width / Math.max(1, times.length - 1);
  const span = scale.max - scale.min || 1;
  const xOf = (time: string) => plot.x + step * times.indexOf(time);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);
  const safeTop = upper[0]!;
  const safeBottom = lower[0]!;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderBand(
      times.map((time, index) => ({ x: xOf(time), y: yOf(upper[index] ?? safeTop) })),
      times.map((time, index) => ({ x: xOf(time), y: yOf(lower[index] ?? safeBottom) })),
      { color: familyOf(ctx.color(3)).accent, opacity: 0.12 },
    ),
  ];

  legs.forEach((leg, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    const points = items
      .filter((item) => (item.group?.trim() || '运输段') === leg)
      .map((item) => ({ x: xOf(item.label.trim()), y: yOf(item.value ?? 0) }));
    if (points.length === 0) return;

    parts.push(
      renderPolyline(points, {
        color,
        strokeWidth: 2.2,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
      ...items
        .filter((item) => (item.group?.trim() || '运输段') === leg)
        .map((item) => {
          const value = item.value ?? 0;
          const breach = value > safeTop || value < safeBottom;
          return renderDot({
            cx: xOf(item.label.trim()),
            cy: yOf(value),
            r: breach ? 5 : 3.5,
            fill: breach ? options.theme.dangerColor : color,
            stroke: DIAGRAM.cardFill,
            strokeWidth: 1.5,
          });
        }),
    );
  });

  parts.push(
    renderCategoryAxis(
      times.map((time) => xOf(time)),
      times,
      plot,
      style,
    ),
    renderTextBlock({
      lines: [`安全 ${safeBottom}~${safeTop}°C`],
      x: plot.x + plot.width,
      y: plot.y - 6,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: familyOf(ctx.color(3)).accent,
      anchor: 'end',
      weight: 600,
    }),
  );

  legs.forEach((leg, index) => {
    const x = plot.x + legs.length * 84 - index * 84;
    parts.push(
      renderDot({ cx: x + 5, cy: plot.y + 8, r: 5, fill: familyOf(ctx.color(index % 6)).accent }),
      renderTextBlock({
        lines: [leg],
        x: x + 16,
        y: plot.y + 12,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const coldChainDefinition: ChartDefinition<'ColdChain'> = {
  type: 'ColdChain',
  name: '冷链温控图',
  use: '冷链运输温控、超温预警、质量追溯',
  fields: 'items 的 group 为运输段、label 为时间点、value 为温度、secondary 为安全上限、duration 为安全下限',
  dataShape: 'items',
  render,
};
