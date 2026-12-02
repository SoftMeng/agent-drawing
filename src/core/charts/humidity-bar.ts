import type { ChartContext, ChartDefinition } from './definition.js';
import { renderProportionBar } from './plot-kit.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 湿度条：水滴符号 + 水平占比条。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(56, (ctx.area.height - SPACE.lg) / items.length);
  const drop = symbolFor('湿度', 'droplets') ?? symbolFor('cloud', 'cloud');
  const iconX = ctx.area.x + 24;
  const barX = ctx.area.x + 56;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const ratio = Math.max(0, Math.min(1, (item.value ?? 0) / 100));
    const y = ctx.area.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 190, FONT.archItem)],
        x: ctx.area.x + 56,
        y: y + rowH / 2 - 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderProportionBar(
        { x: barX, y: y + rowH / 2 + 6, width: ctx.area.width - 56 - 96, height: 12 },
        ratio,
        color,
        { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
      ),
      renderTextBlock({
        lines: [`${Math.round(item.value ?? 0)}%`],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + 10,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
    if (drop) {
      parts.push(renderSymbol({ x: iconX - 11, y: y + rowH / 2 - 11, size: 22, fragment: drop, color }));
    }
  });

  return parts.join('');
}

export const humidityBarDefinition: ChartDefinition<'HumidityBar'> = {
  type: 'HumidityBar',
  name: '湿度条形图',
  use: '环境湿度监测、含水率对比、湿度分布',
  fields: 'items 的 label 为监测点、value 为湿度（0~100）',
  dataShape: 'items',
  render,
};
