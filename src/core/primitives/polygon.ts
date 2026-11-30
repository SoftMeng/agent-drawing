import { el } from './attrs.js';

export interface PolygonOptions {
  points: { x: number; y: number }[];
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

/** 闭合多边形：面积图、雷达图、漏斗段等。 */
export function renderPolygon(options: PolygonOptions): string {
  const { points, fill, stroke, strokeWidth, opacity } = options;
  if (points.length < 3) return '';

  const d =
    `M ${points[0]!.x} ${points[0]!.y}` +
    points
      .slice(1)
      .map((point) => ` L ${point.x} ${point.y}`)
      .join('') +
    ' Z';
  return el('path', {
    d,
    fill: fill ?? 'none',
    stroke,
    'stroke-width': strokeWidth,
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round',
    opacity,
  });
}

export interface DonutSectorOptions {
  cx: number;
  cy: number;
  rOuter: number;
  rInner: number;
  /** 起始角（度，0 在右侧，顺时针为正） */
  startAngle: number;
  endAngle: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

/** 环形扇段：外弧 + 内弧围成的一段（甜甜圈、饼图、玫瑰图共用）。 */
export function renderDonutSector(options: DonutSectorOptions): string {
  const { cx, cy, rOuter, rInner, startAngle, endAngle, fill, stroke, strokeWidth, opacity } = options;
  const toPoint = (radius: number, angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
  };

  const large = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
  const outerStart = toPoint(rOuter, startAngle);
  const outerEnd = toPoint(rOuter, endAngle);
  const innerEnd = toPoint(rInner, endAngle);
  const innerStart = toPoint(rInner, startAngle);
  const d = [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${rOuter} ${rOuter} 0 ${large} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${rInner} ${rInner} 0 ${large} 0 ${innerStart.x} ${innerStart.y}`,
    'Z',
  ].join(' ');

  return el('path', {
    d,
    fill: fill ?? 'none',
    stroke,
    'stroke-width': strokeWidth,
    'stroke-linejoin': 'round',
    opacity,
  });
}
