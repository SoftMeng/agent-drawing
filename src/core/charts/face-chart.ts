import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSymbol, symbolFor } from './picto-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 满意度分档对应的表情：高到低依次是大笑、微笑、平淡、皱眉、生气。 */
const MOOD_LADDER = [
  { min: 80, face: 'laugh', label: '很满意' },
  { min: 60, face: 'smile', label: '满意' },
  { min: 40, face: 'meh', label: '一般' },
  { min: 20, face: 'frown', label: '不满意' },
  { min: 0, face: 'angry', label: '很不满意' },
] as const;

function moodOf(score: number) {
  return MOOD_LADDER.find((mood) => score >= mood.min) ?? MOOD_LADDER[MOOD_LADDER.length - 1]!;
}

/** 表情图：每条目按满意度给表情与档位说明。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.md) / items.length);
  const size = Math.min(30, rowH * 0.5);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const score = Math.max(0, Math.min(100, item.value ?? 0));
    const mood = moodOf(score);
    const fragment = symbolFor(mood.face, mood.face);
    const y = ctx.area.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 220, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (fragment) {
      parts.push(renderSymbol({ x: ctx.area.x + 236, y: y + rowH / 2 - size / 2, size, fragment, color }));
    }
    parts.push(
      renderTextBlock({
        lines: [mood.label],
        x: ctx.area.x + 284,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${score}%`],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const faceChartDefinition: ChartDefinition<'FaceChart'> = {
  type: 'FaceChart',
  name: '表情满意度图',
  use: '客户满意度、员工情绪温度、课堂氛围',
  fields: 'items 的 label 为对象、value 为满意度（0~100），按分档匹配表情',
  dataShape: 'items',
  render,
};
