import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderLine } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 样机框：设备线框内的区块占位，块高随占比。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const frameWidth = Math.min(420, ctx.area.width * 0.44);
  const frameHeight = ctx.area.height * 0.82;
  const frameX = ctx.area.x + SPACE.xxl;
  const frameY = ctx.area.y + ctx.area.height * 0.1;
  const innerX = frameX + SPACE.lg;
  const innerWidth = frameWidth - SPACE.lg * 2;
  const totalWeight = items.reduce((sum, item) => sum + Math.max(1, item.value ?? 1), 0);
  const parts: string[] = [ctx.title()];

  parts.push(
    renderSurface({
      path: shapePath('rect', frameWidth, frameHeight, options.seed, options.isHandDrawn, 22),
      x: frameX,
      y: frameY,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.6,
    }),
    renderLine({
      x1: innerX,
      y1: frameY + 34,
      x2: innerX + innerWidth,
      y2: frameY + 34,
      color: DIAGRAM.cardStroke,
      strokeWidth: 1,
    }),
  );

  let cursor = frameY + 34 + SPACE.md;
  items.forEach((item, index) => {
    const weight = Math.max(1, item.value ?? 1);
    const blockHeight = ((frameHeight - 34 - SPACE.lg * 2 - SPACE.sm * (items.length - 1)) * weight) / totalWeight;
    const color = DIAGRAM.emptyCell;

    parts.push(
      renderSurface({
        path: shapePath('rect', innerWidth, blockHeight, options.seed + index, options.isHandDrawn, 10),
        x: innerX,
        y: cursor,
        fill: color,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, innerWidth - SPACE.md * 2, FONT.archItemMin)],
        x: innerX + SPACE.md,
        y: cursor + blockHeight / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
    cursor += blockHeight + SPACE.sm;
  });

  const noteX = frameX + frameWidth + SPACE.xxl;
  if (noteX + 240 <= ctx.area.x + ctx.area.width) {
    parts.push(
      renderTextBlock({
        lines: ['区块占比说明'],
        x: noteX,
        y: frameY + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 700,
      }),
    );
    items.forEach((item, index) => {
      parts.push(
        renderTextBlock({
          lines: [`${item.label} · ${item.value ?? 1} 份`],
          x: noteX,
          y: frameY + 56 + index * 28,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
        }),
      );
    });
  }

  return parts.join('');
}

export const mockupFrameDefinition: ChartDefinition<'MockupFrame'> = {
  type: 'MockupFrame',
  name: '样机框图',
  use: '页面骨架、信息层级提案、布局走查',
  fields: 'items 的 label 为区块名、value 为区块占比权重',
  dataShape: 'items',
  render,
};
