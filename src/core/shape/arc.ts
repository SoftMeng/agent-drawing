/** 扇形几何：极坐标下的环形扇区。 */
export interface ArcGeometry {
  cx: number;
  cy: number;
  r0: number;
  r1: number;
  /** 起始角（弧度） */
  a0: number;
  /** 终止角（弧度） */
  a1: number;
}

/**
 * 环形扇区路径（旭日图）。
 * 角度按 SVG 的 y 轴向下约定，从 a0 顺时针扫到 a1。
 */
export function annularSectorPath(arc: ArcGeometry): string {
  const { cx, cy, r0, r1, a0, a1 } = arc;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const point = (radius: number, angle: number) =>
    `${round(cx + Math.cos(angle) * radius)} ${round(cy + Math.sin(angle) * radius)}`;

  return [
    `M ${point(r0, a0)}`,
    `A ${round(r0)} ${round(r0)} 0 ${large} 1 ${point(r0, a1)}`,
    `L ${point(r1, a1)}`,
    `A ${round(r1)} ${round(r1)} 0 ${large} 0 ${point(r1, a0)}`,
    'Z',
  ].join(' ');
}

/** 扇区中点的极坐标位置：标签沿环带排布时用。 */
export function arcMidPoint(arc: ArcGeometry): { x: number; y: number; angle: number } {
  const angle = (arc.a0 + arc.a1) / 2;
  const radius = (arc.r0 + arc.r1) / 2;
  return { x: arc.cx + Math.cos(angle) * radius, y: arc.cy + Math.sin(angle) * radius, angle };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}
