import type { ChartContext, ChartDefinition } from './definition.js';
import { renderProportionBar } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 牛鞭效应：链条各环节订单量逐级放大，标注相对末端需求的放大倍数。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const base = items[0]!.value ?? 1;
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const rowH = Math.min(64, (ctx.area.height - SPACE.xl) / items.length);
  const barX = ctx.area.x + 148;
  const barW = ctx.area.width - 148 - 132;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const order = item.value ?? 0;
    const color = familyOf(ctx.color(index % 6)).accent;
    const multiple = base > 0 ? order / base : 0;
    const y = ctx.area.y + rowH * index;

    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderProportionBar(
        { x: barX, y: y + rowH / 2 - 11, width: barW, height: 22 },
        order / max,
        color,
        { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
      ),
      renderTextBlock({
        lines: [`${order}`],
        x: barX + barW * (order / max) + SPACE.sm,
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${multiple.toFixed(1)}× 需求`],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: multiple > 1.4 ? options.theme.dangerColor : DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );

    const note = item.description?.trim();
    if (note) {
      parts.push(
        renderTextBlock({
          lines: [note],
          x: ctx.area.x,
          y: y + rowH / 2 + FONT.archItem * 1.5,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
      );
    }
  });

  return parts.join('');
}

export const bullwhipChartDefinition: ChartDefinition<'BullwhipChart'> = {
  type: 'BullwhipChart',
  name: '牛鞭效应图',
  use: '供应链波动放大分析、库存策略评估、信息共享论证',
  fields: 'items 按链条顺序排列，label 为环节、value 为订单量、description 为说明',
  dataShape: 'items',
  render,
};
