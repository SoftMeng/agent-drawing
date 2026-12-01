import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode, renderFocusFrame } from '../primitives/node.js';
import { renderLine } from '../primitives/connector.js';
import { perimeterPoint } from '../shape/perimeter.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { fitText } from '../text/layout.js';
import { measureEm } from '../text/metrics.js';
import { ellipsePoint } from '../util/geometry.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';
import { widthWeight, EMPHASIS_STROKE } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';

const CARD_H = 92;
const MIN_CARD_W = 150;
const MAX_CARD_W = 280;
/** 卡片占环槽位的比例，余量留给辐条 */
const SLOT_FILL = 0.42;
const HUB_RADIUS = 78;

/** 扇形展开：中心枢纽承载标题，卡片沿椭圆环分布，辐条相连。 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed, showTitle } = ctx.options;
  const { area } = ctx;
  const cx = area.x + area.width / 2;
  const cy = area.y + area.height / 2;
  const gap = SPACE.xl * spacingFor(ctx.hints).node;

  const rx = area.width / 2 - MAX_CARD_W / 2 - gap;
  const ry = area.height / 2 - CARD_H / 2 - gap;
  const slot = 2 * rx * Math.sin(Math.PI / items.length);
  const widths = items.map((item) =>
    clamp(slot * SLOT_FILL * widthWeight(ctx.hints, item.id), MIN_CARD_W, MAX_CARD_W),
  );
  const step = 360 / items.length;
  const centers = items.map((_, index) => ellipsePoint(cx, cy, rx, ry, -90 + index * step));
  const hubRadius = Math.min(HUB_RADIUS, rx * 0.5, ry * 0.5);

  const parts: string[] = [];

  for (const [index, center] of centers.entries()) {
    const dx = center.x - cx;
    const dy = center.y - cy;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const emphasized = ctx.emphasized(items[index]!.id);
    // 卡片边界：从卡片中心朝枢纽求交，与可见形状一致
    const edge = perimeterPoint(
      'rect',
      { x: center.x - widths[index]! / 2, y: center.y - CARD_H / 2, width: widths[index]!, height: CARD_H },
      { x: cx, y: cy },
    );

    parts.push(
      renderLine({
        x1: cx + ux * hubRadius,
        y1: cy + uy * hubRadius,
        x2: edge.x,
        y2: edge.y,
        color: theme.primaryColor,
        strokeWidth: emphasized ? 1.5 * EMPHASIS_STROKE : 1.5,
        opacity: emphasized ? 0.8 : 0.4,
      }),
    );
  }

  parts.push(
    renderDot({
      cx,
      cy,
      r: hubRadius,
      fill: theme.backgroundColor,
      stroke: theme.primaryColor,
      strokeWidth: isHandDrawn ? theme.strokeWidth : 2,
    }),
  );

  if (showTitle && ctx.data.title) {
    const hubTextWidth = hubRadius * 1.55;
    const singleLineSize = Math.min(24, hubTextWidth / Math.max(1, measureEm(ctx.data.title)));
    const hubFit =
      singleLineSize >= 14
        ? { lines: [ctx.data.title], fontSize: singleLineSize }
        : fitText(ctx.data.title, {
            maxWidth: hubTextWidth,
            fontSize: 24,
            minFontSize: 13,
            behavior: 'shrink',
            maxLines: 2,
            lineHeight: 1.2,
          });
    const blockHeight = hubFit.lines.length * hubFit.fontSize * 1.25;
    parts.push(
      renderTextBlock({
        lines: hubFit.lines,
        x: cx,
        y: cy - blockHeight / 2 + hubFit.fontSize * 0.85,
        fontSize: hubFit.fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        weight: 700,
        lineHeight: 1.25,
      }),
    );
  }

  for (const [index, center] of centers.entries()) {
    const item = items[index]!;
    const emphasized = ctx.emphasized(item.id);
    if (emphasized) {
      parts.push(
        renderFocusFrame({
          x: center.x - widths[index]! / 2,
          y: center.y - CARD_H / 2,
          width: widths[index]!,
          height: CARD_H,
          shape: 'rect',
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + index,
        }),
      );
    }
    parts.push(
      renderNode({
        x: center.x - widths[index]! / 2,
        y: center.y - CARD_H / 2,
        width: widths[index]!,
        height: CARD_H,
        label: item.label,
        description: item.description,
        color: ctx.color(index),
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.nodeLabel,
        strokeScale: emphasized ? EMPHASIS_STROKE : 1,
      }),
    );
  }

  return parts.join('');
}

export const fanDefinition: ChartDefinition<'Fan'> = {
  type: 'Fan',
  name: '扇形展开图',
  use: '一个中心概念向若干并列维度展开',
  fields: 'items 为并列维度',
  dataShape: 'items',
  render,
};
