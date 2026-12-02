import type { ChartContext, ChartDefinition } from './definition.js';
import { renderProportionBar } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 前后对比：每行「前值条 → 后值条」与变化幅度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const max = Math.max(...items.flatMap((item) => [item.value ?? 0, item.secondary ?? 0]), 1);
  const rowH = Math.min(76, (ctx.area.height - SPACE.lg) / items.length);
  const barX = ctx.area.x + 168;
  const barW = ctx.area.width - 168 - 120;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const before = item.value ?? 0;
    const after = item.secondary ?? 0;
    const delta = before === 0 ? 0 : ((after - before) / before) * 100;
    const muted = DIAGRAM.connector;
    const color = familyOf(ctx.color(index % 6)).accent;
    const y = ctx.area.y + rowH * index;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 160, FONT.archItem)],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderProportionBar({ x: barX, y: y + 12, width: barW, height: 14 }, before / max, muted, {
        track: DIAGRAM.emptyCell,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
      renderProportionBar({ x: barX, y: y + rowH - 26, width: barW, height: 14 }, after / max, color, {
        track: DIAGRAM.emptyCell,
        seed: options.seed + index + 1,
        handDrawn: options.isHandDrawn,
      }),
      renderTextBlock({
        lines: [`${before} → ${after}`],
        x: barX + barW + SPACE.sm,
        y: y + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (delta !== 0) {
      parts.push(
        renderTextBlock({
          lines: [`${delta > 0 ? '+' : ''}${delta.toFixed(0)}%`],
          x: ctx.area.x + ctx.area.width,
          y: y + rowH / 2 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: delta > 0 ? familyOf(ctx.color(3)).accent : options.theme.dangerColor,
          anchor: 'end',
          weight: 700,
        }),
      );
    }
  });

  parts.push(
    renderTextBlock({ lines: ['改前'], x: barX, y: ctx.area.y - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'start' }),
    renderTextBlock({ lines: ['改后'], x: barX + barW, y: ctx.area.y - 6, fontSize: FONT.archItemMin, fontFamily: options.font.latin, fontFamilyCjk: options.font.cjk, fill: DIAGRAM.cardDescInk, anchor: 'end' }),
  );

  return parts.join('');
}

export const beforeAfterDefinition: ChartDefinition<'BeforeAfter'> = {
  type: 'BeforeAfter',
  name: '前后对比图',
  use: '改造前后对比、实验组对照、优化收益展示',
  fields: 'items 的 label 为条目、value 为改前值、secondary 为改后值',
  dataShape: 'items',
  render,
};
