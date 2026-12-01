import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/**
 * 情感条：每条一个情感分，正值向右、负值向左。
 * 评价、舆情、口碑的正负分布，一眼可辨。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const labelWidth = Math.min(
    150,
    Math.max(...items.map((item) => ctx.metrics.width(item.label, FONT.archItem))) + 20,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const zeroX = plotX + plotWidth / 2;
  const rowHeight = Math.min(46, ctx.area.height / items.length);
  const maxAbs = Math.max(...items.map((item) => Math.abs(item.value!)), 1);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowHeight * index;
    const centerY = y + rowHeight / 2;
    const value = item.value!;
    const width = (Math.abs(value) / maxAbs) * (plotWidth / 2);
    const positive = value >= 0;
    const color = positive ? theme.primaryColor : theme.dangerColor;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: centerY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
      renderPanel({
        x: positive ? zeroX : zeroX - width,
        y: centerY - 9,
        width: Math.max(2, width),
        height: 18,
        radius: 4,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
      renderTextBlock({
        lines: [`${positive ? '+' : ''}${Math.round(value)}`],
        x: positive ? zeroX + width + 8 : zeroX - width - 8,
        y: centerY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: SURFACE_INK,
        anchor: positive ? 'start' : 'end',
        weight: 700,
      }),
    );
  });

  // 零轴
  parts.push(
    renderPanel({
      x: zeroX - 1,
      y: ctx.area.y,
      width: 2,
      height: rowHeight * items.length,
      radius: 0,
      fill: theme.mutedColor,
      stroke: 'none',
      opacity: 0.4,
    }),
  );

  return parts.join('');
}

export const sentimentStripDefinition: ChartDefinition<'SentimentStrip'> = {
  type: 'SentimentStrip',
  name: '情感条',
  use: '情感评分、口碑正负、评价分布',
  fields: 'items 的 label 为对象、value 为情感分（正负）',
  dataShape: 'items',
  render,
};
