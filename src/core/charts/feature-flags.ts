import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 特性开关：开关状态看板（开 / 关 / 灰度）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const columns = Math.min(items.length, 4);
  const rows = Math.ceil(items.length / columns);
  const gap = SPACE.md;
  const cardWidth = (ctx.area.width - gap * (columns - 1)) / columns;
  const cardHeight = Math.min(92, (ctx.area.height - gap * (rows - 1)) / rows);
  const top = ctx.area.y + Math.max(0, (ctx.area.height - (cardHeight * rows + gap * (rows - 1))) / 2);
  const parts: string[] = [];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = ctx.area.x + column * (cardWidth + gap);
    const y = top + row * (cardHeight + gap);
    const on = (item.value ?? 0) >= 1;
    const gray = (item.value ?? 0) === 0.5;
    const family = familyOf(ctx.color(index % 6));
    const chipFill = on ? family.accent : gray ? DIAGRAM.emptyCell : DIAGRAM.cardFill;
    const chipInk = on ? DIAGRAM.markInk : DIAGRAM.cardDescInk;

    parts.push(
      renderSurface({
        path: shapePath('rect', cardWidth, cardHeight, options.seed + index, options.isHandDrawn, 10),
        x,
        y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [item.label],
        x: x + SPACE.md,
        y: y + 26,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description ?? ''],
        x: x + SPACE.md,
        y: y + 46,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
      renderSurface({
        path: shapePath('rect', 46, 20, options.seed + index, options.isHandDrawn, 10),
        x: x + cardWidth - 58,
        y: y + cardHeight - 30,
        fill: chipFill,
        stroke: on ? 'none' : DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderTextBlock({
        lines: [on ? '开启' : gray ? '灰度' : '关闭'],
        x: x + cardWidth - 35,
        y: y + cardHeight - 16,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: chipInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const featureFlagsDefinition: ChartDefinition<'FeatureFlags'> = {
  type: 'FeatureFlags',
  name: '特性开关看板',
  use: '灰度开关、特性状态、开关清理',
  fields: 'items 的 label 为开关名、description 为说明、value 为状态（1 开 / 0.5 灰度 / 0 关）',
  dataShape: 'items',
  render,
};
