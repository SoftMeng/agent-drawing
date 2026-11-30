import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 进度清单：每行一条进度条，看完成度排名。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const rowHeight = Math.min(64, ctx.area.height / items.length);
  const listTop = ctx.area.y + (ctx.area.height - rowHeight * items.length) / 2;
  const labelWidth = Math.min(
    220,
    Math.max(...items.map((item) => measureText(item.label, FONT.archItem))) + 16,
  );
  const barArea = ctx.area.width - labelWidth - 72;

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = listTop + rowHeight * index + (rowHeight - 30) / 2;
    const percent = Math.min(100, Math.max(0, item.value!));
    const color = ctx.color(index % 6);

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: y + 15 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    parts.push(
      renderPanel({
        x: ctx.area.x + labelWidth,
        y,
        width: barArea,
        height: 30,
        radius: 8,
        fill: tint(color, 0.86),
        stroke: 'none',
      }),
    );
    parts.push(
      renderPanel({
        x: ctx.area.x + labelWidth,
        y,
        width: Math.max(4, (barArea * percent) / 100),
        height: 30,
        radius: 8,
        fill: color,
        stroke: 'none',
        opacity: 0.92,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [`${Math.round(percent)}%`],
        x: ctx.area.x + labelWidth + barArea + 12,
        y: y + 15 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
      }),
    );
  });

  return parts.join('');
}

export const progressListDefinition: ChartDefinition<'ProgressList'> = {
  type: 'ProgressList',
  name: '进度清单',
  use: '完成度排名、任务达成、指标进度',
  fields: 'items 携带 value 百分比（0-100）',
  dataShape: 'items',
  render,
};
