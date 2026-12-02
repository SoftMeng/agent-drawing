import type { Rect } from '../util/geometry.js';

/**
 * 地理与空间族共用件：示意级几何。
 * 这些图是「示意图」不是真实投影：坐标由数据在画布上铺开，不接地图底图。
 */

export interface GeoPoint {
  x: number;
  y: number;
}

/** 归一化坐标 → 画布坐标（留出边距）。 */
export function geoPoint(area: Rect, u: number, v: number, pad = 40): GeoPoint {
  return {
    x: area.x + pad + u * (area.width - pad * 2),
    y: area.y + pad + v * (area.height - pad * 2),
  };
}

/** 同心多边形环：等高线、覆盖范围用。 */
export function concentricRings(center: GeoPoint, radius: number, count: number, sides = 12): GeoPoint[][] {
  return Array.from({ length: count }, (_, ring) =>
    Array.from({ length: sides + 1 }, (_, index) => {
      const angle = (index / sides) * Math.PI * 2;
      const r = radius * ((ring + 1) / count);
      return { x: center.x + Math.cos(angle) * r, y: center.y + Math.sin(angle) * r * 0.62 };
    }),
  );
}

/** 多边形描边（等高线环用）。 */
export function ringPath(points: GeoPoint[]): string {
  if (points.length < 2) return '';
  const head = points[0]!;
  return (
    `M ${head.x} ${head.y} ` +
    points.slice(1).map((point) => `L ${point.x} ${point.y}`).join(' ') +
    ' Z'
  );
}
