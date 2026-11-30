import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 价格阶梯：各档位价格排成阶梯，越高越贵。
 * 定价档位、套餐梯度、客单价分布一眼看全。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const maxValue = Math.max(...items.map((item) => item.value!), 1);
  const labelBand = FONT.archItem * 2.2;
  const axisBand = FONT.archItem * 1.8;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand - axisBand;
  const step = ctx.area.width / items.length;
  const barWidth = Math.min(step * 0.58, 86);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const x = ctx.area.x + step * index + (step - barWidth) / 2;
    const height = (item.value! / maxValue) * plotHeight;
    const y = plotTop + plotHeight - height;
    const color = ctx.color(index % 6);

    parts.push(
      renderPanel({
        x,
        y,
        width: barWidth,
        height,
        radius: 6,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: x + barWidth / 2,
        y: y - 10,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, step - 10, FONT.archItem)],
        x: x + barWidth / 2,
        y: plotTop + plotHeight + FONT.archItem * 1.5,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        opacity: 0.85,
      }),
    );

    // 阶梯连线
    const next = items[index + 1];
    if (next) {
      const nextX = ctx.area.x + step * (index + 1) + (step - barWidth) / 2;
      const nextHeight = (next.value! / maxValue) * plotHeight;
      const nextY = plotTop + plotHeight - nextHeight;
      parts.push(
        renderPanel({
          x: x + barWidth,
          y: Math.min(y + height, nextY) - 1,
          width: nextX - (x + barWidth),
          height: 2,
          radius: 1,
          fill: theme.mutedColor,
          stroke: 'none',
          opacity: 0.45,
        }),
      );
    }
  });

  return parts.join('');
}

export const pricingLadderDefinition: ChartDefinition<'PricingLadder'> = {
  type: 'PricingLadder',
  name: '价格阶梯',
  use: '定价档位、套餐梯度、价格带分布',
  fields: 'items 的 label 为档位、value 为价格',
  dataShape: 'items',
  render,
};
