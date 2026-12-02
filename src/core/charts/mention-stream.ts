import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSegmentBar } from './vital-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 提及流：关键词按行排布，行内按时段切段，段宽即提及量。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const keywords = [...new Set(items.map((item) => item.group?.trim() || '关键词'))];
  const times = [...new Set(items.map((item) => item.label.trim()))];
  const colorOf = (keyword: string) => familyOf(ctx.color(keywords.indexOf(keyword) % 6)).accent;
  const nameW = 132;
  const plot = {
    x: ctx.area.x + nameW,
    y: ctx.area.y + 26,
    width: ctx.area.width - nameW - SPACE.md,
    height: ctx.area.height - 40,
  };
  const rowH = plot.height / keywords.length;
  const slot = plot.width / times.length;
  const parts: string[] = [ctx.title()];

  times.forEach((time, index) => {
    parts.push(
      renderTextBlock({
        lines: [time],
        x: plot.x + slot * (index + 0.5),
        y: plot.y - 10,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
      }),
    );
  });

  keywords.forEach((keyword, index) => {
    const y = plot.y + rowH * index + (rowH - 20) / 2;
    const members = items.filter((item) => (item.group?.trim() || '关键词') === keyword);
    parts.push(
      renderTextBlock({
        lines: [truncateText(keyword, nameW - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: plot.y + rowH * (index + 0.5) + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSegmentBar(
        { x: plot.x, y, width: plot.width, height: 20 },
        times.map((time) => ({
          label: time,
          value: members.find((member) => member.label.trim() === time)?.value ?? 0,
          color: colorOf(keyword),
        })),
        { seed: options.seed + index, handDrawn: options.isHandDrawn, gap: 2 },
      ),
    );
  });

  return parts.join('');
}

export const mentionStreamDefinition: ChartDefinition<'MentionStream'> = {
  type: 'MentionStream',
  name: '提及流量图',
  use: '舆情时段分布、关键词热度对比、传播节奏观察',
  fields: 'items 的 group 为关键词、label 为时段、value 为提及量',
  dataShape: 'items',
  render,
};
