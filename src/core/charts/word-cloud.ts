import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { packWords, wordSizes, type WordEntry } from './text-kit.js';
import { shade } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';

/**
 * 词云：字号即词频，词的密度构成版面。
 * 纯排版，位置确定 —— 同输入必得同图。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const entries: WordEntry[] = items.map((item) => ({ text: item.label, value: item.value! }));
  const sizes = wordSizes(entries, ctx.metrics, { min: 13, max: 46 });
  const placements = packWords(entries, sizes, ctx.area, ctx.metrics, { gap: 16, maxSize: 76 });

  const maxValue = Math.max(...items.map((item) => item.value!));
  const parts: string[] = [ctx.title()];

  placements.forEach((placement, index) => {
    const value = entries[index]?.value ?? 0;
    const ratio = maxValue > 0 ? value / maxValue : 0;
    const color = shade(ctx.color(Math.min(5, Math.floor(ratio * 5.99))), 0.3);
    parts.push(
      renderTextBlock({
        lines: [placement.text],
        x: placement.x,
        y: placement.y,
        fontSize: placement.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: color,
        anchor: 'start',
        weight: placement.fontSize > 22 ? 700 : 500,
      }),
    );
  });

  return parts.join('');
}

export const wordCloudDefinition: ChartDefinition<'WordCloud'> = {
  type: 'WordCloud',
  name: '词云',
  use: '关键词权重、话题热度、词频分布',
  fields: 'items 的 label 为词、value 为权重',
  dataShape: 'items',
  render,
};
