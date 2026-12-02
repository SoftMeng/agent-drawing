import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 字阶：每行以对应字号渲染示例文字，右侧标注 px。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(76, (ctx.area.height - SPACE.md) / items.length);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const size = Math.max(9, Math.min(48, item.value ?? 14));
    const y = ctx.area.y + rowH * (index + 0.5);
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 160, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description?.trim() || '文字示例 Aa'],
        x: ctx.area.x + 170,
        y: y + size * 0.78,
        fontSize: size,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${size}px`],
        x: ctx.area.x + ctx.area.width,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );
  });

  return parts.join('');
}

export const typeScaleDefinition: ChartDefinition<'TypeScale'> = {
  type: 'TypeScale',
  name: '字阶图',
  use: '字号规范、排版交付、设计系统文档',
  fields: 'items 的 label 为字阶名、value 为字号（px）、description 为示例文案',
  dataShape: 'items',
  render,
};
