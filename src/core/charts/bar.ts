import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { fitText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';
import { densityFactor, isEmphasized } from '../layout/resolve.js';

const VALUE_COL = 76;
const MIN_LABEL_W = 96;

/** 横向条形图：轨道满宽、数值成列、左侧有基线。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior } = options;
  const { area } = ctx;

  const values = items.map((item) =>
    typeof item.value === 'number' && Number.isFinite(item.value) ? item.value : 0,
  );
  const maxValue = Math.max(...values, 0) || 1;

  const labelWidth = clamp(
    Math.max(...items.map((item) => measureText(item.label, FONT.axisLabel)), MIN_LABEL_W),
    MIN_LABEL_W,
    area.width * 0.24,
  );
  const trackLeft = area.x + labelWidth + SPACE.xl;
  const trackWidth = Math.max(120, area.width - labelWidth - VALUE_COL - SPACE.xl * 2);

  const factor = densityFactor(hints);
  const rowGap = clamp(((area.height / items.length) * 0.32) * factor, 12, 96);
  const barHeight = clamp(((area.height - rowGap * (items.length - 1)) / items.length) * 0.62, 18, 84);
  const blockHeight = items.length * barHeight + (items.length - 1) * rowGap;
  const blockTop = area.y + Math.max(0, (area.height - blockHeight) / 2);

  const parts: string[] = [ctx.title()];
  const anyEmphasis = items.some((item) => isEmphasized(hints, item.id));

  parts.push(
    renderLine({
      x1: trackLeft - SPACE.md,
      y1: blockTop - SPACE.md,
      x2: trackLeft - SPACE.md,
      y2: blockTop + blockHeight + SPACE.md,
      color: theme.primaryColor,
      strokeWidth: 1,
      opacity: 0.28,
    }),
  );

  items.forEach((item, index) => {
    const barTop = blockTop + index * (barHeight + rowGap);
    const ratio = Math.max(0, values[index] ?? 0) / maxValue;
    const barWidth = Math.max(4, trackWidth * ratio);
    const color = ctx.color(index);
    const emphasized = isEmphasized(hints, item.id);
    const dimmed = anyEmphasis && !emphasized;
    const radius = { tl: 0, tr: barHeight / 2, br: barHeight / 2, bl: 0 };

    const labelFit = fitText(item.label, {
      maxWidth: labelWidth - SPACE.lg,
      fontSize: FONT.axisLabel,
      behavior: textBehavior === 'wrap' ? 'wrap' : 'truncate',
      maxLines: textBehavior === 'wrap' ? 2 : 1,
    });
    parts.push(
      renderTextBlock({
        lines: labelFit.lines,
        x: trackLeft - SPACE.xl,
        y: barTop + barHeight / 2 + FONT.axisLabel * 0.36,
        fontSize: labelFit.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'end',
        weight: 600,
        lineHeight: 1.3,
        opacity: dimmed ? 0.5 : undefined,
      }),
    );

    parts.push(
      renderPanel({
        x: trackLeft,
        y: barTop,
        width: trackWidth,
        height: barHeight,
        radius,
        fill: theme.secondaryColor,
        opacity: dimmed ? 0.35 : 0.5,
      }),
    );

    parts.push(
      renderPanel({
        x: trackLeft,
        y: barTop,
        width: barWidth,
        height: barHeight,
        radius,
        fill: color,
        stroke: theme.primaryColor,
        strokeWidth: options.isHandDrawn ? theme.strokeWidth : 1.2,
        opacity: dimmed ? 0.45 : 0.98,
      }),
    );

    const valueText = typeof item.value === 'number' ? formatValue(item.value) : '';
    if (!valueText) return;
    parts.push(
      renderTextBlock({
        lines: [valueText],
        x: area.x + area.width,
        y: barTop + barHeight / 2 + FONT.axisLabel * 0.36,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'end',
        weight: 600,
        opacity: dimmed ? 0.5 : undefined,
      }),
    );
  });

  return parts.join('');
}

function formatValue(value: number): string {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

export const barDefinition: ChartDefinition<'Bar'> = {
  type: 'Bar',
  name: '条形图',
  use: '需要比较数值大小',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
