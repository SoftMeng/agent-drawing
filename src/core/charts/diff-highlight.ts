import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 差异高亮：每行左右两值，中间按差异方向给记号。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const rowH = Math.min(64, (ctx.area.height - SPACE.lg) / items.length);
  const midX = ctx.area.x + ctx.area.width * 0.5;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const left = item.value ?? 0;
    const right = item.secondary ?? 0;
    const delta = left === 0 ? 0 : ((right - left) / left) * 100;
    const changed = Math.abs(delta) >= 1;
    const direction = delta > 0 ? '↑' : delta < 0 ? '↓' : '＝';
    const color = !changed ? DIAGRAM.groupInk : delta > 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor;
    const y = ctx.area.y + rowH * index;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 260, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${left}`],
        x: midX - 72,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
      renderTextBlock({
        lines: [direction],
        x: midX,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${right}`],
        x: midX + 72,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [changed ? `${Math.abs(delta).toFixed(0)}%` : '持平'],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: color,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const diffHighlightDefinition: ChartDefinition<'DiffHighlight'> = {
  type: 'DiffHighlight',
  name: '差异高亮表',
  use: '版本差异、配置对比、口径核对',
  fields: 'items 的 label 为条目、value 为基准值、secondary 为对照值',
  dataShape: 'items',
  render,
};
