import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutVTimeline } from '../layout/engines/vtimeline.js';
import { densityFactor } from '../layout/resolve.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderCard } from '../primitives/card.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 纵向时间线：事件沿竖轴排开。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font, isHandDrawn, seed } = options;

  const layout = layoutVTimeline({
    items: items.map((item) => ({ id: item.id, label: item.label, description: item.description })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const parts: string[] = [ctx.title()];

  const axisX = ctx.area.x + 46;
  const first = layout.nodes[0];
  const last = layout.nodes[layout.nodes.length - 1];
  if (first && last) {
    parts.push(
      renderLine({
        x1: axisX,
        y1: first.box.y + first.box.height / 2,
        x2: axisX,
        y2: last.box.y + last.box.height / 2,
        color: DIAGRAM.connector,
        strokeWidth: 1.6,
        opacity: 0.6,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    const color = ctx.color(index % 6);
    const cy = node.box.y + node.box.height / 2;
    parts.push(
      renderDot({
        cx: axisX,
        cy,
        r: 6,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 2,
      }),
    );
    parts.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: item.description,
        font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: color,
        handDrawn: isHandDrawn,
        seed: seed + index,
        padding: 10,
        radius: 8,
      }),
    );
  });

  return parts.join('');
}

export const timelineVerticalDefinition: ChartDefinition<'TimelineVertical'> = {
  type: 'TimelineVertical',
  name: '纵向时间线',
  use: '事件序列、发布历史、进展回顾',
  fields: 'items 按顺序排列',
  dataShape: 'items',
  render,
};
