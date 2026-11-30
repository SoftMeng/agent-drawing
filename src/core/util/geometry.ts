export const toRad = (deg: number) => (deg * Math.PI) / 180;
export const toDeg = (rad: number) => (rad * 180) / Math.PI;

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function polar(cx: number, cy: number, radius: number, angleDeg: number): Point {
  return {
    x: cx + radius * Math.cos(toRad(angleDeg)),
    y: cy + radius * Math.sin(toRad(angleDeg)),
  };
}

export function ellipsePoint(cx: number, cy: number, rx: number, ry: number, angleDeg: number): Point {
  return {
    x: cx + rx * Math.cos(toRad(angleDeg)),
    y: cy + ry * Math.sin(toRad(angleDeg)),
  };
}

/** 从矩形中心朝目标点射出，与矩形边界的交点。 */
export function boxEdgePoint(box: Rect, toward: Point): Point {
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  const halfWidth = box.width / 2;
  const halfHeight = box.height / 2;
  const scale = Math.min(
    dx === 0 ? Infinity : halfWidth / Math.abs(dx),
    dy === 0 ? Infinity : halfHeight / Math.abs(dy),
  );
  return { x: cx + dx * scale, y: cy + dy * scale };
}

/**
 * 折线上按弧长取点：t 从 0（起点）到 1（终点）。
 * 用于把标签放在连线的中点或某个比例处。
 */
export function pointAtPath(points: Point[], t: number): Point {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const length = Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y);
    lengths.push(length);
    total += length;
  }
  if (total === 0) return points[0]!;

  let remain = total * t;
  for (let i = 0; i < lengths.length; i++) {
    if (remain <= lengths[i]!) {
      const ratio = lengths[i] === 0 ? 0 : remain / lengths[i]!;
      return {
        x: points[i]!.x + (points[i + 1]!.x - points[i]!.x) * ratio,
        y: points[i]!.y + (points[i + 1]!.y - points[i]!.y) * ratio,
      };
    }
    remain -= lengths[i]!;
  }
  return points[points.length - 1]!;
}

/**
 * 椭圆环上某个节点「离开其包围盒」所需的角度偏移。
 * 用于把弧形箭头精确终止在节点边缘，而不是留出空隙。
 */
export function ringExitOffset(options: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angleDeg: number;
  boxCenter: Point;
  boxWidth: number;
  boxHeight: number;
  direction: 1 | -1;
  maxOffsetDeg: number;
}): number {
  const { cx, cy, rx, ry, angleDeg, boxCenter, boxWidth, boxHeight, direction, maxOffsetDeg } = options;

  const inside = (offset: number) => {
    const point = ellipsePoint(cx, cy, rx, ry, angleDeg + direction * offset);
    return (
      Math.abs(point.x - boxCenter.x) <= boxWidth / 2 && Math.abs(point.y - boxCenter.y) <= boxHeight / 2
    );
  };

  if (!inside(0)) return 0;

  let low = 0;
  let high = maxOffsetDeg;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (inside(mid)) low = mid;
    else high = mid;
  }
  return low;
}
