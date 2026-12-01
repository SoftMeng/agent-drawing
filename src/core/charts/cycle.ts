import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode, renderFocusFrame } from '../primitives/node.js';
import { renderArc } from '../primitives/connector.js';
import { ellipsePoint, ringExitOffset } from '../util/geometry.js';
import { FONT, SPACE, clamp } from '../design/tokens.js';
import { widthWeight, EMPHASIS_STROKE } from '../layout/resolve.js';
import { spacingFor } from '../layout/spacing.js';

const NODE_H = 88;
const MAX_NODE_W = 260;
/** 节点占环槽位的比例，余量留给弧线 */
const SLOT_FILL = 0.42;
const MIN_NODE_W = 120;

/** 环形流程：节点沿椭圆环分布，箭头沿弧线精确终止于节点边缘。 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = ctx.options;
  const { area } = ctx;
  const cx = area.x + area.width / 2;
  const cy = area.y + area.height / 2;
  const gap = SPACE.xl * spacingFor(ctx.hints).node;

  const step = 360 / items.length;
  const rx = area.width / 2 - MAX_NODE_W / 2 - gap;
  const ry = area.height / 2 - NODE_H / 2 - gap;
  const slot = 2 * rx * Math.sin(Math.PI / items.length);
  const widths = items.map((item) =>
    clamp(slot * SLOT_FILL * widthWeight(ctx.hints, item.id), MIN_NODE_W, MAX_NODE_W),
  );
  const angles = items.map((_, index) => -90 + index * step);
  const centers = angles.map((angle) => ellipsePoint(cx, cy, rx, ry, angle));

  const parts: string[] = [ctx.title()];

  const exits = centers.map((center, index) => ({
    forward: ringExitOffset({
      cx, cy, rx, ry,
      angleDeg: angles[index]!,
      boxCenter: center,
      boxWidth: widths[index]!,
      boxHeight: NODE_H,
      direction: 1,
      maxOffsetDeg: step / 2,
    }),
    backward: ringExitOffset({
      cx, cy, rx, ry,
      angleDeg: angles[index]!,
      boxCenter: center,
      boxWidth: widths[index]!,
      boxHeight: NODE_H,
      direction: -1,
      maxOffsetDeg: step / 2,
    }),
  }));

  for (let i = 0; i < items.length; i++) {
    const nextIndex = (i + 1) % items.length;
    const startAngle = angles[i]! + exits[i]!.forward;
    let endAngle = angles[nextIndex]! - exits[nextIndex]!.backward;
    if (endAngle < startAngle) endAngle += 360;
    if (endAngle <= startAngle) endAngle = startAngle + 1;

    parts.push(
      renderArc({
        cx, cy, rx, ry, startAngle, endAngle,
        color: theme.primaryColor,
        strokeWidth: theme.strokeWidth,
        marker: ctx.marker,
        opacity: isHandDrawn ? 0.8 : 1,
      }),
    );
  }

  for (let i = 0; i < items.length; i++) {
    const center = centers[i]!;
    const item = items[i]!;
    if (ctx.emphasized(item.id)) {
      parts.push(
        renderFocusFrame({
          x: center.x - widths[i]! / 2,
          y: center.y - NODE_H / 2,
          width: widths[i]!,
          height: NODE_H,
          shape: 'pill',
          color: theme.primaryColor,
          handDrawn: isHandDrawn,
          seed: seed + i,
        }),
      );
    }
    parts.push(
      renderNode({
        x: center.x - widths[i]! / 2,
        y: center.y - NODE_H / 2,
        width: widths[i]!,
        height: NODE_H,
        label: item.label,
        description: item.description,
        color: ctx.color(i),
        shape: 'pill',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + i,
        fontSize: FONT.nodeLabel,
        strokeScale: ctx.emphasized(item.id) ? EMPHASIS_STROKE : 1,
      }),
    );
  }

  return parts.join('');
}

export const cycleDefinition: ChartDefinition<'Cycle'> = {
  type: 'Cycle',
  name: '环形图',
  use: '首尾相接的循环、迭代闭环',
  fields: 'items 按环序排列',
  dataShape: 'items',
  render,
};
