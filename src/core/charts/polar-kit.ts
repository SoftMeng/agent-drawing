import type { Rect } from '../util/geometry.js';
import type { FontPair } from '../types.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import type { ArcGeometry } from '../shape/arc.js';

/**
 * 极坐标族的共用件：极坐标绘图区、角度约定、径向刻度、同心网格。
 * 极区图 / 径向条 / 风车 / 螺旋 / 时钟 / 仪表 都从这里取几何。
 */

/** 极坐标绘图区：圆心与可用半径。 */
export interface PolarFrame {
  cx: number;
  cy: number;
  radius: number;
}

/** 角度约定：0 度在右侧（3 点方向），顺时针为正，与 SVG 的 y 轴向下一致。 */
export function polarFrame(area: Rect, padding = 18): PolarFrame {
  return {
    cx: area.x + area.width / 2,
    cy: area.y + area.height / 2,
    radius: Math.max(24, Math.min(area.width, area.height) / 2 - padding),
  };
}

/** 极坐标点。 */
export function polarPoint(frame: PolarFrame, radius: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: frame.cx + Math.cos(rad) * radius, y: frame.cy + Math.sin(rad) * radius };
}

/** 环形扇区几何：角度入参为度，内部转弧度。 */
export function sectorGeometry(
  frame: PolarFrame,
  r0: number,
  r1: number,
  startDeg: number,
  endDeg: number,
): ArcGeometry {
  return {
    cx: frame.cx,
    cy: frame.cy,
    r0,
    r1,
    a0: (startDeg * Math.PI) / 180,
    a1: (endDeg * Math.PI) / 180,
  };
}

/** 数值 → 半径：从 innerRatio 处起算，值域 [0, max] 线性映射。 */
export function radialValue(value: number, max: number, frame: PolarFrame, innerRatio = 0.25): number {
  const inner = frame.radius * innerRatio;
  return inner + (frame.radius - inner) * Math.max(0, Math.min(1, value / (max || 1)));
}

/** 数值 → 半径（面积正比）：半径按平方根缩放，扇区面积才与数值成正比。 */
export function radialAreaValue(value: number, max: number, frame: PolarFrame, innerRatio = 0): number {
  const inner = frame.radius * innerRatio;
  const span = frame.radius - inner;
  return inner + span * Math.sqrt(Math.max(0, Math.min(1, value / (max || 1))));
}

export interface PolarGridOptions {
  /** 同心圆圈数 */
  rings: number;
  /** 辐射轴条数 */
  spokes?: number;
  /** 角度标签：与 spokes 等长 */
  labels?: string[];
  font: FontPair;
  fontSize: number;
  ink: string;
  lineColor: string;
  /** 同心圆起始半径占比 */
  innerRatio?: number;
}

/** 极坐标网格：同心圆 + 辐射轴 + 角度刻度标签。 */
export function renderPolarGrid(frame: PolarFrame, options: PolarGridOptions): string {
  const innerRatio = options.innerRatio ?? 0.28;
  const parts: string[] = [];

  for (let ring = 0; ring <= options.rings; ring += 1) {
    const ratio = innerRatio + ((1 - innerRatio) * ring) / options.rings;
    parts.push(
      renderDot({
        cx: frame.cx,
        cy: frame.cy,
        r: frame.radius * ratio,
        fill: 'none',
        stroke: options.lineColor,
        strokeWidth: 1,
        opacity: ring === options.rings ? 0.55 : 0.28,
      }),
    );
  }

  const spokes = options.spokes ?? 0;
  for (let spoke = 0; spoke < spokes; spoke += 1) {
    const angle = -90 + (360 / spokes) * spoke;
    const outer = polarPoint(frame, frame.radius, angle);
    parts.push(
      renderLine({
        x1: frame.cx,
        y1: frame.cy,
        x2: outer.x,
        y2: outer.y,
        color: options.lineColor,
        strokeWidth: 1,
        opacity: 0.22,
      }),
    );
    const label = options.labels?.[spoke];
    if (label) {
      const anchor = polarPoint(frame, frame.radius + 14, angle);
      parts.push(
        renderTextBlock({
          lines: [label],
          x: anchor.x,
          y: anchor.y + options.fontSize * 0.34,
          fontSize: options.fontSize,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: options.ink,
          anchor: 'middle',
          opacity: 0.8,
        }),
      );
    }
  }

  return parts.join('');
}
