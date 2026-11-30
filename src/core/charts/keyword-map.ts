import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { packWords, wordSizes, type WordEntry } from './text-kit.js';
import { readableText, shade } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 关键词地图：按主题分区，每个主题一簇词。
 * 词在地图上的位置有归属，比一张词云更容易读出结构。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const topics = new Map<string, typeof items>();
  for (const item of items) {
    const topic = item.group?.trim() || '默认';
    if (!topics.has(topic)) topics.set(topic, []);
    topics.get(topic)!.push(item);
  }

  const topicNames = [...topics.keys()];
  const columns = Math.ceil(Math.sqrt(topicNames.length));
  const gap = SPACE.lg;
  const cellWidth = (ctx.area.width - gap * (columns - 1)) / columns;
  const titleBand = FONT.archGroup * 2;

  // 先按最大高度排版，再按实际文字块收拢面板高度
  const blocks = topicNames.map((topic, index) => {
    const entries: WordEntry[] = topics.get(topic)!.map((item) => ({ text: item.label, value: item.value! }));
    const sizes = wordSizes(entries, ctx.metrics, { min: 12, max: 24 });
    const columnX = ctx.area.x + (cellWidth + gap) * (index % columns);
    const region = {
      x: columnX + SPACE.md,
      y: ctx.area.y + titleBand,
      width: cellWidth - SPACE.md * 2,
      height: ctx.area.height - titleBand,
    };
    const placements = packWords(entries, sizes, region, ctx.metrics, { gap: 10, lineRatio: 1.5, fill: 0.3, maxSize: 26 });
    const top = Math.min(...placements.map((placement) => placement.y - placement.fontSize));
    const bottom = Math.max(...placements.map((placement) => placement.y + placement.fontSize * 0.3));
    return {
      topic,
      color: shade(ctx.color(index % 6), 0.34),
      placements,
      height: titleBand + (bottom - top) + SPACE.lg,
      offsetY: top,
    };
  });

  // 逐行摆放：一行的高度取该行最高的面板
  const parts: string[] = [ctx.title()];
  let y = ctx.area.y;
  for (let index = 0; index < blocks.length; index += columns) {
    const row = blocks.slice(index, index + columns);
    const rowHeight = Math.max(...row.map((block) => block.height));
    row.forEach((block, columnIndex) => {
      const x = ctx.area.x + (cellWidth + gap) * columnIndex;
      parts.push(
        renderPanel({
          x,
          y,
          width: cellWidth,
          height: rowHeight,
          radius: 14,
          fill: DIAGRAM.groupFill,
          stroke: 'none',
        }),
        renderTextBlock({
          lines: [block.topic],
          x: x + SPACE.md,
          y: y + FONT.archGroup,
          fontSize: FONT.archGroup,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: readableText(block.color, DIAGRAM.cardInk, '#ffffff'),
          anchor: 'start',
          weight: 700,
        }),
      );

      block.placements.forEach((placement) => {
        parts.push(
          renderTextBlock({
            lines: [placement.text],
            x: placement.x,
            y: placement.y - block.offsetY + y + titleBand,
            fontSize: placement.fontSize,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.cardInk,
            anchor: 'start',
            weight: placement.fontSize > 17 ? 600 : 400,
            opacity: 0.85,
          }),
        );
      });
    });
    y += rowHeight + gap;
  }

  return parts.join('');
}

export const keywordMapDefinition: ChartDefinition<'KeywordMap'> = {
  type: 'KeywordMap',
  name: '关键词地图',
  use: '主题聚类、词群结构、语义分区',
  fields: 'items 的 label 为词、group 为主题、value 为权重',
  dataShape: 'items',
  render,
};
