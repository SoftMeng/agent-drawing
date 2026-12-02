import type { ChartContext, ChartDefinition } from './definition.js';
import { renderBadge } from '../primitives/mark.js';
import { renderLine, renderPolyline } from '../primitives/connector.js';
import { renderCard } from '../primitives/card.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 学习路径：步骤沿主轴交错上下，序号徽标串起推进顺序。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const axisY = ctx.area.y + ctx.area.height / 2;
  const step = ctx.area.width / items.length;
  const cardWidth = Math.min(230, step - SPACE.xl);
  const cardHeight = 88;
  const parts: string[] = [ctx.title()];

  parts.push(
    renderLine({
      x1: ctx.area.x + 8,
      y1: axisY,
      x2: ctx.area.x + ctx.area.width - 8,
      y2: axisY,
      color: DIAGRAM.connector,
      strokeWidth: 1.6,
    }),
  );

  items.forEach((item, index) => {
    const centerX = ctx.area.x + step * (index + 0.5);
    const above = index % 2 === 0;
    const cardY = above ? axisY - 26 - cardHeight : axisY + 26;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderBadge({
        x: centerX - 14,
        y: axisY - 14,
        value: index + 1,
        size: 14,
        fill: color,
        textColor: ctx.ink(color),
        fontFamily: options.font.latin,
      }),
      renderCard({
        x: centerX - cardWidth / 2,
        y: cardY,
        width: cardWidth,
        height: cardHeight,
        label: item.label,
        description: item.description,
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: color,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
      renderLine({
        x1: centerX,
        y1: above ? axisY - 26 : axisY + 14,
        x2: centerX,
        y2: above ? axisY - 14 : axisY + 26,
        color: DIAGRAM.connector,
        strokeWidth: 1.4,
      }),
    );
  });

  return parts.join('');
}

export const learningPathDefinition: ChartDefinition<'LearningPath'> = {
  type: 'LearningPath',
  name: '学习路径图',
  use: '课程路线、入门指南、成长阶段规划',
  fields: 'items 按顺序排列，label 为阶段名、description 为要点说明',
  dataShape: 'items',
  render,
};
