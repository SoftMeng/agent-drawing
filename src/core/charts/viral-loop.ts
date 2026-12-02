import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderArc } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { ringFrame, ringPoint } from './ring-kit.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 病毒循环：环节沿环排布，弧形箭头表传递方向，环心标 K 因子。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const frame = ringFrame(ctx.area, items.length, { innerRatio: 0.62, padding: 56 });
  const nodeR = Math.min(64, (frame.rOuter - frame.rInner) * 0.42);
  const kFactor = items.reduce((product, item) => product * Math.max(0, Math.min(1, (item.value ?? 0) / 100)), 1);
  const parts: string[] = [ctx.title()];

  // 环形传递弧：从每环节中心角到下一环节中心角
  items.forEach((item, index) => {
    const start = frame.angles[index]! + 18;
    const end = frame.angles[(index + 1) % items.length]! - 18;
    const wrap = end < start ? end + 360 : end;
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderArc({
        cx: frame.cx,
        cy: frame.cy,
        rx: (frame.rOuter + frame.rInner) / 2,
        ry: (frame.rOuter + frame.rInner) / 2,
        startAngle: start,
        endAngle: wrap,
        color,
        strokeWidth: 2,
        opacity: 0.8,
        marker: ctx.marker,
      }),
    );
  });

  items.forEach((item, index) => {
    const center = ringPoint(frame.cx, frame.cy, (frame.rOuter + frame.rInner) / 2, frame.angles[index]!);
    const color = familyOf(ctx.color(index % 6)).accent;
    const label = item.description?.trim();

    parts.push(
      renderSurface({
        path: shapePath('rect', nodeR * 2, nodeR * 1.4, options.seed + index, options.isHandDrawn, 12),
        x: center.x - nodeR,
        y: center.y - nodeR * 0.7,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderDot({ cx: center.x - nodeR + 10, cy: center.y, r: 4.5, fill: color }),
      renderTextBlock({
        lines: [item.label],
        x: center.x - nodeR + 20,
        y: center.y + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (label) {
      parts.push(
        renderTextBlock({
          lines: [label],
          x: center.x - nodeR + 20,
          y: center.y + FONT.archItemMin * 1.6,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
      );
    }
  });

  parts.push(
    renderTextBlock({
      lines: [`K = ${kFactor.toFixed(2)}`],
      x: frame.cx,
      y: frame.cy + FONT.nodeLabelLarge * 0.36,
      fontSize: FONT.nodeLabelLarge,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: kFactor >= 1 ? familyOf(ctx.color(3)).accent : DIAGRAM.cardDescInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: ['病毒系数'],
      x: frame.cx,
      y: frame.cy - FONT.archItemMin,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
    }),
  );

  return parts.join('');
}

export const viralLoopDefinition: ChartDefinition<'ViralLoop'> = {
  type: 'ViralLoop',
  name: '病毒循环图',
  use: '裂变活动设计、邀请链路评估、增长循环优化',
  fields: 'items 按循环顺序排列，label 为环节、value 为该环节转化率（0~100）、description 为说明；环心为各环节连乘的 K 因子',
  dataShape: 'items',
  render,
};
