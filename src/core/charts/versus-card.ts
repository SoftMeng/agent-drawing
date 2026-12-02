import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 对抗卡：左右两张卡各列指标，中央 VS 徽标。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const sides = [...new Set(items.map((item) => item.group?.trim() || '未分组'))];
  const leftName = sides[0] ?? '甲方';
  const rightName = sides[1] ?? '乙方';
  const cardWidth = (ctx.area.width - 120) / 2;
  const cardHeight = ctx.area.height * 0.62;
  const top = ctx.area.y + ctx.area.height * 0.16;
  const parts: string[] = [ctx.title()];

  sides.slice(0, 2).forEach((side, sideIndex) => {
    const x = sideIndex === 0 ? ctx.area.x : ctx.area.x + ctx.area.width - cardWidth;
    const family = familyOf(ctx.color(sideIndex * 2));
    const metrics = items.filter((item) => (item.group?.trim() || '未分组') === side);
    const score = metrics.reduce((sum, item) => sum + (item.value ?? 0), 0);

    parts.push(
      renderSurface({
        path: shapePath('rect', cardWidth, cardHeight, options.seed + sideIndex, options.isHandDrawn, 18),
        x,
        y: top,
        fill: DIAGRAM.cardFill,
        stroke: family.stroke,
        strokeWidth: 1.6,
      }),
      renderTextBlock({
        lines: [truncateText(side, cardWidth - SPACE.lg * 2, FONT.nodeLabel)],
        x: x + cardWidth / 2,
        y: top + 44,
        fontSize: FONT.nodeLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${score}`],
        x: x + cardWidth / 2,
        y: top + 84,
        fontSize: FONT.nodeLabelLarge,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'middle',
        weight: 700,
      }),
    );

    metrics.slice(0, 5).forEach((metric, metricIndex) => {
      const rowY = top + 124 + metricIndex * 34;
      parts.push(
        renderTextBlock({
          lines: [truncateText(metric.label, cardWidth - 160, FONT.archItem)],
          x: x + SPACE.lg,
          y: rowY + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
        renderTextBlock({
          lines: [`${metric.value}`],
          x: x + cardWidth - SPACE.lg,
          y: rowY + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  parts.push(
    renderDot({ cx: ctx.area.x + ctx.area.width / 2, cy: top + cardHeight / 2, r: 34, fill: DIAGRAM.cardFill, stroke: DIAGRAM.cardStroke, strokeWidth: 1.6 }),
    renderTextBlock({
      lines: ['VS'],
      x: ctx.area.x + ctx.area.width / 2,
      y: top + cardHeight / 2 + FONT.nodeLabelLarge * 0.36,
      fontSize: FONT.nodeLabelLarge,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 700,
    }),
  );
  void leftName;
  void rightName;

  return parts.join('');
}

export const versusCardDefinition: ChartDefinition<'VersusCard'> = {
  type: 'VersusCard',
  name: '对抗卡',
  use: '方案对比、两队对抗、竞品对照',
  fields: 'items 的 group 为对阵双方名称、label 为指标、value 为指标值',
  dataShape: 'items',
  render,
};
