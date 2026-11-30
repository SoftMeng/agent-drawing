import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { packWords, wordSizes, type WordEntry } from './text-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 标签云：词以圆角标签排布，同类的词同色。
 * 比词云更整齐，适合分类标签墙。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const categories: string[] = [];
  for (const item of items) {
    const category = item.group?.trim() || '默认';
    if (!categories.includes(category)) categories.push(category);
  }

  const entries: WordEntry[] = items.map((item) => ({ text: item.label, value: item.value! }));
  const sizes = wordSizes(entries, ctx.metrics, { min: 12, max: 26 });
  const placements = packWords(entries, sizes, ctx.area, ctx.metrics, { gap: 12, lineRatio: 1.9, fill: 0.3, maxSize: 30 });

  const parts: string[] = [ctx.title()];

  placements.forEach((placement, index) => {
    const item = items[index]!;
    const category = item.group?.trim() || '默认';
    const color = ctx.color(categories.indexOf(category) % 6);
    const paddingX = 12;
    const paddingY = 7;

    parts.push(
      renderPanel({
        x: placement.x - paddingX,
        y: placement.y - placement.fontSize * 0.82 - paddingY + 3,
        width: placement.width + paddingX * 2,
        height: placement.fontSize * 1.12 + paddingY * 2,
        radius: Math.min(18, (placement.fontSize + paddingY * 2) / 2),
        fill: color,
        stroke: 'none',
        opacity: 0.16,
      }),
      renderTextBlock({
        lines: [placement.text],
        x: placement.x,
        y: placement.y,
        fontSize: placement.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: placement.fontSize > 18 ? 700 : 500,
      }),
    );
  });

  return parts.join('');
}

export const tagCloudDefinition: ChartDefinition<'TagCloud'> = {
  type: 'TagCloud',
  name: '标签云',
  use: '分类标签墙、话题标签、标签热度',
  fields: 'items 的 label 为标签、group 为分类、value 为权重',
  dataShape: 'items',
  render,
};
