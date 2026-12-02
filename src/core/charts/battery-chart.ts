import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 电池图：一排电池，电量随数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const slot = (ctx.area.width - SPACE.lg) / items.length;
  const bodyWidth = Math.min(120, slot - SPACE.xl);
  const bodyHeight = bodyWidth * 0.46;
  const baseY = ctx.area.y + ctx.area.height * 0.46;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const x = ctx.area.x + SPACE.lg / 2 + slot * (index + 0.5) - bodyWidth / 2;
    const color = familyOf(ctx.color(index % 6)).accent;
    const fillWidth = (bodyWidth - 12) * ratio;

    parts.push(
      renderSurface({
        path: shapePath('rect', bodyWidth, bodyHeight, options.seed + index, options.isHandDrawn, 8),
        x,
        y: baseY - bodyHeight / 2,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.4,
      }),
      // 正极凸头
      renderSurface({
        path: shapePath('rect', 8, bodyHeight * 0.4, options.seed + index + 1, options.isHandDrawn, 3),
        x: x + bodyWidth,
        y: baseY - bodyHeight * 0.2,
        fill: DIAGRAM.cardStroke,
      }),
      renderSurface({
        path: shapePath('rect', Math.max(4, fillWidth), bodyHeight - 12, options.seed + index + 2, options.isHandDrawn, 5),
        x: x + 6,
        y: baseY - bodyHeight / 2 + 6,
        fill: color,
      }),
      renderTextBlock({
        lines: [`${Math.round(item.value ?? 0)}%`],
        x: x + bodyWidth / 2,
        y: baseY - bodyHeight / 2 - 10,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, slot - SPACE.sm, FONT.archItemMin)],
        x: x + bodyWidth / 2,
        y: baseY + bodyHeight / 2 + 22,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const batteryChartDefinition: ChartDefinition<'BatteryChart'> = {
  type: 'BatteryChart',
  name: '电池电量图',
  use: '设备电量巡检、余量盘点、资源余位',
  fields: 'items 的 label 为条目、value 为电量（0~100）',
  dataShape: 'items',
  render,
};
