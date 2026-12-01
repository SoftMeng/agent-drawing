import type { NodeShape } from './paths.js';
import type { Point, Rect } from '../util/geometry.js';

/**
 * 形状周长求交：从形状中心朝目标方向射出，与**可见形状**的边界相交。
 *
 * 引擎按包围盒裁剪边端点，而节点画成圆 / 胶囊时盒角是空的 ——
 * 端点会浮在形状之外。这里按形状实际画出的几何求交，绘制层用它裁剪端点。
 */

/** 胶囊（pill 与 circle 共用）：核心线段两端为圆心，半径 = 高的一半。 */
function capsulePoint(box: Rect, toward: Point): Point {
  const r = box.height / 2;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const dx = toward.x - cx;
  const dy = toward.y - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  // 胶囊 = 以 y = cy 的线段为核心、向外扩 r 的形状；核心段两端是圆心
  const leftX = box.x + r;
  const rightX = box.x + box.width - r;
  const candidates: Point[] = [];

  // 与两个端点圆求交：只接受落在该端「外侧」的交点（另一侧交点在胶囊内部）
  for (const [capX, outer] of [
    [leftX, (x: number) => x <= leftX],
    [rightX, (x: number) => x >= rightX],
  ] as [number, (x: number) => boolean][]) {
    const ex = cx - capX;
    const a = dx * dx + dy * dy;
    const b = 2 * ex * dx;
    const c = ex * ex - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) continue;
    const root = Math.sqrt(disc);
    for (const t of [(-b + root) / (2 * a), (-b - root) / (2 * a)]) {
      if (t <= 0) continue;
      const point = { x: cx + dx * t, y: cy + dy * t };
      if (outer(point.x)) candidates.push(point);
    }
  }

  // 与上下两条切线求交
  if (dy !== 0) {
    for (const edgeY of [box.y, box.y + box.height]) {
      const t = (edgeY - cy) / dy;
      if (t <= 0) continue;
      const x = cx + dx * t;
      if (x >= leftX && x <= rightX) candidates.push({ x, y: edgeY });
    }
  }

  if (candidates.length === 0) {
    // 退化为盒求交：保证永远给出一个有限的点
    return boxPoint(box, toward);
  }
  return candidates.reduce((best, point) =>
    Math.hypot(point.x - cx, point.y - cy) < Math.hypot(best.x - cx, best.y - cy) ? point : best,
  );
}

/** 矩形：中心朝目标方向与盒边求交。 */
function boxPoint(box: Rect, toward: Point): Point {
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
 * 形状周长上、朝向 `toward` 的那一点。
 * 支持 rect / circle / pill —— 今天有连线的那几种形状。
 */
export function perimeterPoint(shape: NodeShape, box: Rect, toward: Point): Point {
  if (shape === 'circle' || shape === 'pill') return capsulePoint(box, toward);
  return boxPoint(box, toward);
}

/**
 * 把折线的两端裁到两端形状的周长上。
 * 引擎给的是按包围盒裁剪的折线，绘制层按可见形状收紧首尾。
 */
export function clipEdgeEnds(
  points: Point[],
  ends: { source?: { shape: NodeShape; box: Rect }; target?: { shape: NodeShape; box: Rect } },
): Point[] {
  if (points.length < 2) return points;
  const clipped = points.map((point) => ({ ...point }));
  const { source, target } = ends;

  if (source) {
    const neighbor = clipped[1]!;
    clipped[0] = perimeterPoint(source.shape, source.box, neighbor);
  }
  if (target) {
    const neighbor = clipped[clipped.length - 2]!;
    clipped[clipped.length - 1] = perimeterPoint(target.shape, target.box, neighbor);
  }
  return clipped;
}
