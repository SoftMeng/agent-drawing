import type { Rect } from '../util/geometry.js';
import { renderArc, renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 进度与水量族共用件：弧形表盘与竖管液位。
 * 表盘角度约定与 ring-kit 一致：度数、0 在 12 点方向、顺时针。
 */

/** 极坐标转屏幕：angleDeg 以 12 点方向为 0、顺时针为正。 */
export function gaugePoint(cx: number, cy: number, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
}

export interface GaugeSpec {
  cx: number;
  cy: number;
  radius: number;
  /** 表盘总张角（度），180 为半圆，270 为常见仪表 */
  span: number;
  /** 读数占比 0~1 */
  ratio: number;
  color: string;
  font: { latin: string; cjk: string };
  /** 中心文字 */
  label?: string;
  /** 表盘两端文字 */
  minLabel?: string;
  maxLabel?: string;
}

/** 弧形表盘：量程弧 + 读数弧 + 指针 + 中心文字。 */
export function renderGauge(spec: GaugeSpec): string {
  const { cx, cy, radius, span, ratio } = spec;
  const start = -span / 2;
  const sweep = Math.max(0, Math.min(1, ratio)) * span;
  const needleAngle = start + sweep;
  const needle = gaugePoint(cx, cy, radius * 0.78, needleAngle);

  return [
    renderArc({ cx, cy, rx: radius, ry: radius, startAngle: start, endAngle: start + span, color: DIAGRAM.emptyCell, strokeWidth: 10 }),
    renderArc({ cx, cy, rx: radius, ry: radius, startAngle: start, endAngle: Math.max(start + 0.5, start + sweep), color: spec.color, strokeWidth: 10 }),
    renderNeedle(cx, cy, needle.x, needle.y, spec.color),
    renderDot({ cx, cy, r: 5, fill: DIAGRAM.cardInk }),
    ...(spec.label
      ? [
          renderTextBlock({
            lines: [spec.label],
            x: cx,
            y: cy + (span <= 180 ? radius * 0.42 : radius * 0.5),
            fontSize: FONT.archItem,
            fontFamily: spec.font.latin,
            fontFamilyCjk: spec.font.cjk,
            fill: DIAGRAM.cardInk,
            anchor: 'middle',
            weight: 700,
          }),
        ]
      : []),
    ...(spec.minLabel
      ? [
          renderTextBlock({
            lines: [spec.minLabel],
            x: gaugePoint(cx, cy, radius + 14, start).x,
            y: gaugePoint(cx, cy, radius + 14, start).y + 4,
            fontSize: FONT.archItemMin,
            fontFamily: spec.font.latin,
            fontFamilyCjk: spec.font.cjk,
            fill: DIAGRAM.cardDescInk,
            anchor: (span <= 180 ? 'start' : 'middle') as 'start' | 'middle',
          }),
        ]
      : []),
    ...(spec.maxLabel
      ? [
          renderTextBlock({
            lines: [spec.maxLabel],
            x: gaugePoint(cx, cy, radius + 14, start + span).x,
            y: gaugePoint(cx, cy, radius + 14, start + span).y + 4,
            fontSize: FONT.archItemMin,
            fontFamily: spec.font.latin,
            fontFamilyCjk: spec.font.cjk,
            fill: DIAGRAM.cardDescInk,
            anchor: (span <= 180 ? 'end' : 'middle') as 'end' | 'middle',
          }),
        ]
      : []),
  ].join('');
}

/** 指针：从表盘中心到读数角的直线。 */
function renderNeedle(cx: number, cy: number, x: number, y: number, color: string): string {
  return renderLine({ x1: cx, y1: cy, x2: x, y2: y, color, strokeWidth: 2.4, linecap: 'round' });
}

export interface TubeSpec {
  box: Rect;
  /** 液位占比 0~1 */
  ratio: number;
  color: string;
  font: { latin: string; cjk: string };
  /** 底部标注 */
  label?: string;
  /** 管顶读数 */
  reading?: string;
  /** 带底部圆球（温度计造型） */
  bulb?: boolean;
}

/** 竖管液位：外管 + 内液柱，可带球泡与标注。 */
export function renderLevelTube(spec: TubeSpec): string {
  const { box } = spec;
  const ratio = Math.max(0, Math.min(1, spec.ratio));
  const tubeWidth = Math.min(box.width, 34);
  const tubeX = box.x + (box.width - tubeWidth) / 2;
  const tubeH = spec.bulb ? box.height - tubeWidth * 0.9 : box.height;
  const fillH = Math.max(4, tubeH * ratio);
  const innerWidth = tubeWidth * 0.62;

  return [
    renderSurface({
      path: shapePath('rect', tubeWidth, tubeH, 0, false, tubeWidth / 2),
      x: tubeX,
      y: box.y,
      fill: DIAGRAM.emptyCell,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
    }),
    renderSurface({
      path: shapePath('rect', innerWidth, fillH, 1, false, innerWidth / 2),
      x: tubeX + (tubeWidth - innerWidth) / 2,
      y: box.y + tubeH - fillH,
      fill: spec.color,
    }),
    ...(spec.bulb
      ? [renderDot({ cx: box.x + box.width / 2, cy: box.y + tubeH + tubeWidth * 0.35, r: tubeWidth * 0.62, fill: spec.color, stroke: DIAGRAM.cardStroke, strokeWidth: 1.2 })]
      : []),
    ...(spec.reading
      ? [
          renderTextBlock({
            lines: [spec.reading],
            x: box.x + box.width / 2,
            y: box.y - 8,
            fontSize: FONT.archItem,
            fontFamily: spec.font.latin,
            fontFamilyCjk: spec.font.cjk,
            fill: DIAGRAM.cardInk,
            anchor: 'middle',
            weight: 700,
          }),
        ]
      : []),
    ...(spec.label
      ? [
          renderTextBlock({
            lines: [spec.label],
            x: box.x + box.width / 2,
            y: box.y + (spec.bulb ? tubeH + tubeWidth * 1.5 : tubeH + 18),
            fontSize: FONT.archItemMin,
            fontFamily: spec.font.latin,
            fontFamilyCjk: spec.font.cjk,
            fill: DIAGRAM.cardDescInk,
            anchor: 'middle',
          }),
        ]
      : []),
  ].join('');
}
