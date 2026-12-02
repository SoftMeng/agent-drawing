import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 概念阶梯：难度递增的阶梯排布，从基础概念拾级而上。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const sorted = [...items].sort((a, b) => (a.value ?? 0) - (b.value ?? 0));
  const baseY = ctx.area.y + ctx.area.height - SPACE.xl;
  const stepH = (ctx.area.height - SPACE.xxl - 60) / Math.max(1, sorted.length);
  const stepW = ctx.area.width / sorted.length;
  const parts: string[] = [ctx.title()];

  // 拾级而上的引导线
  parts.push(
    renderLine({
      x1: ctx.area.x + SPACE.sm,
      y1: baseY,
      x2: ctx.area.x + ctx.area.width - SPACE.sm,
      y2: baseY - stepH * (sorted.length - 1),
      color: DIAGRAM.connector,
      strokeWidth: 1.4,
    }),
  );

  sorted.forEach((item, index) => {
    const x = ctx.area.x + stepW * index;
    const top = baseY - stepH * (index + 1);
    const cardHeight = 64;
    const cardWidth = Math.min(stepW - SPACE.lg, 210);
    const family = familyOf(ctx.color(index % 6));

    // 阶梯踏面
    parts.push(
      renderCellCard(
        { x: x + SPACE.sm, y: top, width: stepW - SPACE.lg, height: baseY - top },
        '',
        undefined,
        { font: options.font, handDrawn: options.isHandDrawn, seed: options.seed + index },
      ),
      renderTextBlock({
        lines: [`${index + 1}`],
        x: x + SPACE.md + 8,
        y: top + 24,
        fontSize: FONT.badge,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [item.label],
        x: x + SPACE.md + 34,
        y: top + 26,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    const note = item.description?.trim();
    if (note) {
      parts.push(
        renderTextBlock({
          lines: [note],
          x: x + SPACE.md + 34,
          y: top + 48,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
      );
    }
    void cardHeight;
    void cardWidth;
  });

  return parts.join('');
}

export const conceptLadderDefinition: ChartDefinition<'ConceptLadder'> = {
  type: 'ConceptLadder',
  name: '概念阶梯图',
  use: '概念递进讲解、课程难度分层、教学设计',
  fields: 'items 的 label 为概念、value 为难度（1~5，决定台阶高度）、description 为一句说明',
  dataShape: 'items',
  render,
};
