import type { Rect } from '../util/geometry.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';

/**
 * 金融行情族共用件：阶梯路径、带状区域。
 * 深度图 / 订单簿 / 预测区间都靠这两件表达「量价」结构。
 */

export interface Point {
  x: number;
  y: number;
}

/** 阶梯路径：把折线折成直角台阶（盘口挂单、成交分布）。 */
export function stepPoints(points: Point[]): Point[] {
  const out: Point[] = [];
  points.forEach((point, index) => {
    if (index > 0) out.push({ x: point.x, y: points[index - 1]!.y });
    out.push(point);
  });
  return out;
}

/** 阶梯线（直角，不平滑）。 */
export function renderStepLine(points: Point[], options: { color: string; strokeWidth: number; handDrawn: boolean; seed: number; opacity?: number }): string {
  if (points.length < 2) return '';
  return renderPolyline(stepPoints(points), { ...options, sharp: true });
}

/** 带状区域：两条曲线之间填色（预测区间、回撤带）。 */
export function renderBand(
  top: Point[],
  bottom: Point[],
  options: { color: string; opacity?: number },
): string {
  if (top.length < 2 || bottom.length < 2) return '';
  const points = [...top, ...[...bottom].reverse()];
  return renderPolygon({ points, fill: options.color, opacity: options.opacity ?? 0.16 });
}

/** 数值轴的绘图区：底部留出类目标签的余地。 */
export function financePlot(area: Rect, labelGutter = 56): Rect {
  return {
    x: area.x + labelGutter,
    y: area.y + 16,
    width: Math.max(40, area.width - labelGutter),
    height: Math.max(40, area.height - 70),
  };
}
