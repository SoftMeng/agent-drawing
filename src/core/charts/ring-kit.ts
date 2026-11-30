import type { Rect } from '../util/geometry.js';

/**
 * 环形图表的共用件：圆心、半径、角度切分。
 * 甜甜圈 / 饼图 / 玫瑰图 / 轮盘 都从这里取几何。
 */

export interface RingFrame {
  cx: number;
  cy: number;
  rOuter: number;
  /** 内圈半径（0 即实心饼） */
  rInner: number;
  /** 每个条目的中心角 */
  angles: number[];
  /** 每个条目的起止角 */
  sectors: { start: number; end: number }[];
}

/** 环上一点：角度用度，与 ringFrame 的约定一致。 */
export function ringPoint(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
}

/** 环形绘图区：角度从 12 点方向顺时针切分。 */
export function ringFrame(
  area: Rect,
  count: number,
  options: { innerRatio?: number; padding?: number } = {},
): RingFrame {
  const innerRatio = options.innerRatio ?? 0;
  const padding = options.padding ?? 8;
  const cx = area.x + area.width / 2;
  const cy = area.y + area.height / 2;
  const rOuter = Math.max(20, Math.min(area.width, area.height) / 2 - padding);
  const rInner = rOuter * innerRatio;
  const step = 360 / Math.max(1, count);

  return {
    cx,
    cy,
    rOuter,
    rInner,
    angles: Array.from({ length: count }, (_, index) => -90 + index * step + step / 2),
    sectors: Array.from({ length: count }, (_, index) => ({
      start: -90 + index * step,
      end: -90 + (index + 1) * step,
    })),
  };
}
