import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { FONT } from '../design/tokens.js';

/** 网格列数。 */
const COLS = 10;

/** 华夫图：百分比拆成 100 个格子，看得见的占比。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const count = items.length;
  const gap = 32;
  // 格子随画布放大：宽度与高度都容得下才收
  const size = Math.max(
    10,
    Math.min((ctx.area.width / count - gap) / COLS, (ctx.area.height - 110) / 10),
  );
  const blockWidth = COLS * size;
  const blockHeight = 10 * size;
  const totalWidth = count * blockWidth + (count - 1) * gap;
  const startX = ctx.area.x + (ctx.area.width - totalWidth) / 2;
  const top = ctx.area.y + Math.max(0, (ctx.area.height - blockHeight) / 2 - 20);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const filled = Math.round(Math.min(100, Math.max(0, item.value!)));
    const originX = startX + index * (blockWidth + gap);
    const color = ctx.color(index % 6);

    for (let index = 0; index < 100; index += 1) {
      const column = index % COLS;
      const row = Math.floor(index / COLS);
      const on = index < filled;
      parts.push(
        renderPanel({
          x: originX + column * size,
          y: top + row * size,
          width: size - 2,
          height: size - 2,
          radius: 2,
          fill: on ? color : theme.backgroundColor,
          stroke: on ? 'none' : theme.mutedColor,
          strokeWidth: on ? 0 : 0.8,
          opacity: on ? 0.92 : 0.22,
        }),
      );
    }

    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: originX + blockWidth / 2,
        y: top + blockHeight + 30,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [`${filled}%`],
        x: originX + blockWidth / 2,
        y: top + blockHeight + 52,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const waffleDefinition: ChartDefinition<'Waffle'> = {
  type: 'Waffle',
  name: '华夫图',
  use: '占比构成、完成度、达成率',
  fields: 'items 携带 value 百分比（0-100）',
  dataShape: 'items',
  render,
};
