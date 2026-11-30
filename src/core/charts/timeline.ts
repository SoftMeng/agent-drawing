import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode, renderFocusFrame } from '../primitives/node.js';
import { renderChevron, renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { measureText } from '../text/metrics.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';
import { densityFactor, widthWeight, EMPHASIS_STROKE } from '../layout/resolve.js';

const CARD_H = 88;
const CARD_H_PLAIN = 68;
const MIN_CARD_W = 200;
const MAX_CARD_W = 320;
const STEM = 40;
const END_PADDING = 56;

/** 时间轴：主轴 + 上下交替的事件卡。 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = ctx.options;
  const { area } = ctx;
  const gap = densityFactor(ctx.hints);
  const parts: string[] = [ctx.title()];

  const cardWidth = clamp(
    Math.max(...items.map((item) => Math.max(measureText(item.label, FONT.nodeLabel), measureText(item.description ?? '', FONT.nodeDesc)))) + SPACE.xxl,
    MIN_CARD_W,
    MAX_CARD_W,
  );

  if (ctx.hints.direction === 'vertical') {
    return renderVertical(ctx, parts);
  }

  const axisY = area.y + area.height / 2;
  const left = area.x + cardWidth / 2;
  const right = area.x + area.width - cardWidth / 2;
  const step = items.length > 1 ? (right - left) / (items.length - 1) : 0;
  const axisEnd = right + END_PADDING * gap;
  const maxCard = Math.max(MIN_CARD_W, Math.min(MAX_CARD_W, 2 * step - SPACE.lg));

  parts.push(
    renderLine({
      x1: left - END_PADDING * gap, y1: axisY, x2: axisEnd, y2: axisY,
      color: theme.primaryColor, strokeWidth: theme.strokeWidth, opacity: 0.75, linecap: 'round',
    }),
  );
  parts.push(renderChevron({ x: axisEnd, y: axisY, size: 14, color: theme.primaryColor, strokeWidth: theme.strokeWidth }));

  for (const [index, item] of items.entries()) {
    const x = items.length > 1 ? left + index * step : area.x + area.width / 2;
    const above = index % 2 === 0;
    const color = ctx.color(index);
    const emphasized = ctx.emphasized(item.id);
    const width = clamp(
      cardWidth * widthWeight(ctx.hints, item.id),
      MIN_CARD_W,
      maxCard,
    );
    const height = item.description ? CARD_H : CARD_H_PLAIN;
    const cardY = above ? axisY - STEM - height : axisY + STEM;

    parts.push(
      renderLine({
        x1: x, y1: above ? axisY - 10 : axisY + 10, x2: x, y2: above ? cardY + height : cardY,
        color: theme.primaryColor, strokeWidth: 1.5 * (emphasized ? EMPHASIS_STROKE : 1), opacity: 0.5,
      }),
    );
    parts.push(
      renderDot({
        cx: x, cy: axisY, r: emphasized ? 14 : 10,
        fill: color, stroke: theme.primaryColor, strokeWidth: 2.5,
      }),
    );
    if (emphasized) {
      parts.push(
        renderFocusFrame({
          x: x - width / 2,
          y: cardY,
          width,
          height,
          shape: 'rect',
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + index,
        }),
      );
    }
    parts.push(
      renderNode({
        x: x - width / 2,
        y: cardY,
        width,
        height,
        label: item.label,
        description: item.description,
        color,
        theme, font, textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
        strokeScale: emphasized ? EMPHASIS_STROKE : 1,
      }),
    );
  }

  return parts.join('');
}

/** 纵向时间轴：主轴竖排，卡片在轴两侧交替。 */
function renderVertical(ctx: ChartContext, parts: string[]): string {
  const items = ctx.data.items;
  const { theme, font, textBehavior, isHandDrawn, seed } = ctx.options;
  const { area } = ctx;

  const axisX = area.x + area.width / 2;
  const cardWidth = clamp(area.width * 0.34, 240, 420);
  const top = area.y + CARD_H / 2 + SPACE.lg;
  const bottom = area.y + area.height - CARD_H / 2 - SPACE.lg;
  const step = items.length > 1 ? (bottom - top) / (items.length - 1) : 0;

  parts.push(
    renderLine({
      x1: axisX, y1: top - SPACE.xl, x2: axisX, y2: bottom + SPACE.lg,
      color: theme.primaryColor, strokeWidth: theme.strokeWidth, opacity: 0.75,
    }),
  );
  parts.push(renderChevron({ x: axisX, y: bottom + SPACE.lg, size: 14, color: theme.primaryColor, strokeWidth: theme.strokeWidth, direction: 'down' }));

  for (const [index, item] of items.entries()) {
    const y = items.length > 1 ? top + index * step : (top + bottom) / 2;
    const rightSide = index % 2 === 0;
    const color = ctx.color(index);
    const emphasized = ctx.emphasized(item.id);
    const height = item.description ? CARD_H : CARD_H_PLAIN;
    const cardX = rightSide ? axisX + STEM : axisX - STEM - cardWidth;

    parts.push(
      renderLine({
        x1: axisX, y1: y, x2: rightSide ? axisX + STEM : axisX - STEM, y2: y,
        color: theme.primaryColor, strokeWidth: 1.5 * (emphasized ? EMPHASIS_STROKE : 1), opacity: 0.5,
      }),
    );
    parts.push(
      renderDot({
        cx: axisX, cy: y, r: emphasized ? 14 : 10,
        fill: color, stroke: theme.primaryColor, strokeWidth: 2.5,
      }),
    );
    if (emphasized) {
      parts.push(
        renderFocusFrame({
          x: cardX,
          y: y - height / 2,
          width: cardWidth,
          height,
          shape: 'rect',
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + index,
        }),
      );
    }
    parts.push(
      renderNode({
        x: cardX,
        y: y - height / 2,
        width: cardWidth,
        height,
        label: item.label,
        description: item.description,
        color,
        theme, font, textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
        strokeScale: emphasized ? EMPHASIS_STROKE : 1,
      }),
    );
  }

  return parts.join('');
}

export const timelineDefinition: ChartDefinition<'Timeline'> = {
  type: 'Timeline',
  name: '时间轴',
  use: '有时间点或阶段推进的时间线',
  fields: 'items 按时间排序，label 为时间点，description 为事件',
  dataShape: 'items',
  render,
};
