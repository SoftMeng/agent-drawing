import type { ChartContext, ChartDefinition } from './definition.js';
import { renderBand } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { fitText } from '../text/layout.js';
import { FONT, SPACE } from '../design/tokens.js';
import { EMPHASIS_STROKE } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';

/** 顶层宽度相对底层的比例 */
const TOP_RATIO = 0.3;
/** 金字塔占内容区宽度的比例，其余留给标签列 */
const PYRAMID_RATIO = 0.45;

/** 金字塔：连续剪影的梯形层 + 右侧标签列。 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = ctx.options;
  const { area } = ctx;
  const gap = 2 * spacingFor(ctx.hints).layer;

  const pyramidWidth = area.width * PYRAMID_RATIO;
  const centerX = area.x + pyramidWidth / 2;
  const baseWidth = pyramidWidth;
  const topWidth = baseWidth * TOP_RATIO;
  const labelX = area.x + pyramidWidth + SPACE.xxxl;
  const labelWidth = area.x + area.width - labelX;

  const layerHeight = (area.height - gap * (items.length - 1)) / items.length;
  const widthAt = (step: number) => topWidth + (baseWidth - topWidth) * (step / items.length);

  const parts: string[] = [ctx.title()];

  for (let index = 0; index < items.length; index++) {
    const item = items[index]!;
    const yTop = area.y + index * (layerHeight + gap);
    const bottomWidth = widthAt(index + 1);
    const emphasized = ctx.emphasized(item.id);

    parts.push(
      renderBand({
        x: centerX - bottomWidth / 2,
        y: yTop,
        width: bottomWidth,
        height: layerHeight,
        topInset: (bottomWidth - widthAt(index)) / 2,
        fill: ctx.color(index),
        stroke: theme.primaryColor,
        strokeWidth: (isHandDrawn ? theme.strokeWidth : 1.5) * (emphasized ? EMPHASIS_STROKE : 1),
        handDrawn: isHandDrawn,
        seed,
      }),
    );

    const labelFit = fitText(item.label, {
      maxWidth: labelWidth,
      fontSize: FONT.nodeLabel,
      behavior: textBehavior,
      maxLines: 2,
    });
    const descFit = item.description
      ? fitText(item.description, {
          maxWidth: labelWidth,
          fontSize: FONT.nodeDesc,
          behavior: textBehavior === 'wrap' ? 'wrap' : 'truncate',
          maxLines: 2,
        })
      : null;

    const labelBlockH = labelFit.lines.length * labelFit.fontSize * 1.22;
    const descBlockH = descFit ? descFit.lines.length * FONT.nodeDesc * 1.32 : 0;
    const blockH = labelBlockH + (descFit ? SPACE.md + descBlockH : 0);
    const blockTop = yTop + (layerHeight - blockH) / 2;

    parts.push(
      renderLine({
        x1: centerX + bottomWidth / 2 + SPACE.md,
        y1: yTop + layerHeight / 2,
        x2: labelX - SPACE.lg,
        y2: yTop + layerHeight / 2,
        color: theme.primaryColor,
        strokeWidth: 1.5 * (emphasized ? EMPHASIS_STROKE : 1),
        opacity: emphasized ? 0.8 : 0.4,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: labelFit.lines,
        x: labelX,
        y: blockTop + labelFit.fontSize * 0.85,
        fontSize: labelFit.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
        lineHeight: 1.22,
      }),
    );

    if (descFit) {
      parts.push(
        renderTextBlock({
          lines: descFit.lines,
          x: labelX,
          y: blockTop + labelBlockH + SPACE.md + FONT.nodeDesc * 0.85,
          fontSize: FONT.nodeDesc,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.primaryColor,
          anchor: 'start',
          opacity: 0.72,
          lineHeight: 1.32,
        }),
      );
    }
  }

  return parts.join('');
}

export const pyramidDefinition: ChartDefinition<'Pyramid'> = {
  type: 'Pyramid',
  name: '金字塔',
  use: '层级递进、价值分层、由抽象到具体',
  fields: 'items 从上到下排列',
  dataShape: 'items',
  render,
};
