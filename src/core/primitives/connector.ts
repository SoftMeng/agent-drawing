import { ellipsePoint, type Point } from '../util/geometry.js';
import { jitter } from '../shape/paths.js';
import { el } from './attrs.js';

export type ArrowMarker = 'sketch' | 'clean' | 'neutral';

export interface ConnectorOptions {
  color: string;
  strokeWidth: number;
  handDrawn: boolean;
  seed: number;
  marker?: ArrowMarker;
  opacity?: number;
  /** 直角折线：不平滑，拐角保持 90° */
  sharp?: boolean;
  /** 虚线样式（SVG stroke-dasharray），依赖关系等弱连接用 */
  dash?: string;
}

export const markerId = (marker: ArrowMarker): string => `arrowhead-${marker}`;

/** 直线连接：可选箭头。无 marker 时即普通线段（辐条 / 茎 / 引线）。 */
export function renderLine(
  options: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    color: string;
    strokeWidth: number;
    opacity?: number;
    linecap?: 'round' | 'butt';
    marker?: ArrowMarker;
  },
): string {
  const { x1, y1, x2, y2, color, strokeWidth, opacity, linecap, marker } = options;

  return el('path', {
    d: `M ${x1} ${y1} L ${x2} ${y2}`,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': linecap,
    'stroke-linejoin': 'round',
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

/** 直连箭头：手绘风格带确定性微弯（沿连线法向偏移）。 */
export function renderArrow(
  options: { x1: number; y1: number; x2: number; y2: number } & ConnectorOptions,
): string {
  const { x1, y1, x2, y2, color, strokeWidth, handDrawn, seed, marker, opacity } = options;

  let d: string;
  if (handDrawn) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.hypot(dx, dy) || 1;
    const offset = (jitter(seed, 1) - 0.5) * 12;
    const cpX = (x1 + x2) / 2 + (-dy / length) * offset;
    const cpY = (y1 + y2) / 2 + (dx / length) * offset;
    d = `M ${x1} ${y1} Q ${cpX} ${cpY} ${x2} ${y2}`;
  } else {
    d = `M ${x1} ${y1} L ${x2} ${y2}`;
  }

  return el('path', {
    d,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

export interface ElbowOptions {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** 水平转折线的纵坐标；缺省取两点中点 */
  midY?: number;
  color: string;
  strokeWidth: number;
  marker?: ArrowMarker;
  opacity?: number;
}

/** 正交折线：竖 → 横 → 竖。跨行结构的连接，转折明确而非甩尾。 */
export function renderElbow(options: ElbowOptions): string {
  const { x1, y1, x2, y2, color, strokeWidth, marker, opacity } = options;
  const midY = options.midY ?? (y1 + y2) / 2;

  return el('path', {
    d: `M ${x1} ${y1} L ${x1} ${midY} L ${x2} ${midY} L ${x2} ${y2}`,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

/** 三次贝塞尔：跨行连接，控制点取垂直中点；手绘风格带确定性微抖。 */
export function renderBezier(
  options: { x1: number; y1: number; x2: number; y2: number } & ConnectorOptions,
): string {
  const { x1, y1, x2, y2, color, strokeWidth, handDrawn, seed, marker, opacity } = options;
  const midY = (y1 + y2) / 2 + (handDrawn ? (jitter(seed, 1) - 0.5) * 10 : 0);

  return el('path', {
    d: `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

/** 两点距离。 */
function segmentLength(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** 直角折线带圆角：每个内角在前后段上各收 r，用二次曲线过渡。 */
function roundedPath(points: { x: number; y: number }[], radius: number): string {
  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const prev = points[i - 1]!;
    const node = points[i]!;
    const next = points[i + 1]!;
    const r = Math.min(radius, segmentLength(prev, node) / 2, segmentLength(node, next) / 2);
    const into = {
      x: node.x + ((prev.x - node.x) / (segmentLength(prev, node) || 1)) * r,
      y: node.y + ((prev.y - node.y) / (segmentLength(prev, node) || 1)) * r,
    };
    const outof = {
      x: node.x + ((next.x - node.x) / (segmentLength(node, next) || 1)) * r,
      y: node.y + ((next.y - node.y) / (segmentLength(node, next) || 1)) * r,
    };
    d += ` L ${into.x} ${into.y} Q ${node.x} ${node.y} ${outof.x} ${outof.y}`;
  }
  const last = points[points.length - 1]!;
  return `${d} L ${last.x} ${last.y}`;
}

/** 折线：沿路径点列生成路径。默认平滑；sharp 时逐段直线并给内角加圆角。 */
export function renderPolyline(points: { x: number; y: number }[], options: ConnectorOptions): string {
  const { color, strokeWidth, handDrawn, seed, marker, opacity, dash } = options;
  if (points.length < 2) return '';

  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  if (options.sharp) {
    // 正交走线（含手绘）都保持直角，只放大大圆角，不能被平滑成曲线
    d = roundedPath(points, handDrawn ? 9 : 6);
  } else {
    if (points.length > 2 && !handDrawn) {
      for (let i = 1; i < points.length - 1; i++) {
        const current = points[i]!;
        const next = points[i + 1]!;
        d += ` Q ${current.x} ${current.y} ${(current.x + next.x) / 2} ${(current.y + next.y) / 2}`;
      }
    }
    const last = points[points.length - 1]!;
    const secondLast = points[points.length - 2]!;
    if (handDrawn) {
      const dx = last.x - secondLast.x;
      const dy = last.y - secondLast.y;
      const length = Math.hypot(dx, dy) || 1;
      const offset = (jitter(seed, 2) - 0.5) * 8;
      d += ` Q ${secondLast.x + (-dy / length) * offset} ${secondLast.y + (dx / length) * offset} ${last.x} ${last.y}`;
    } else {
      d += ` L ${last.x} ${last.y}`;
    }
  }

  return el('path', {
    d,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'stroke-dasharray': dash,
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

/** 锥形缎带：两端带宽度，中间收拢 —— 平行集 / 流向连接用。 */
export function renderRibbon(options: {
  x1: number;
  y1: number;
  w1: number;
  x2: number;
  y2: number;
  w2: number;
  color: string;
  opacity?: number;
}): string {
  const { x1, y1, w1, x2, y2, w2, color, opacity } = options;
  const h1 = w1 / 2;
  const h2 = w2 / 2;
  const d =
    `M ${x1} ${y1 - h1} ` +
    `C ${(x1 + x2) / 2} ${y1 - h1}, ${(x1 + x2) / 2} ${y2 - h2}, ${x2} ${y2 - h2} ` +
    `L ${x2} ${y2 + h2} ` +
    `C ${(x1 + x2) / 2} ${y2 + h2}, ${(x1 + x2) / 2} ${y1 + h1}, ${x1} ${y1 + h1} Z`;
  return el('path', { d, fill: color, stroke: 'none', opacity });
}

/** 椭圆弧连接：起始角到终止角（顺时针），角度需已归一化。 */
export function renderArc(
  options: {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    startAngle: number;
    endAngle: number;
  } & Omit<ConnectorOptions, 'seed' | 'handDrawn'>,
): string {
  const { cx, cy, rx, ry, startAngle, endAngle, color, strokeWidth, marker, opacity } = options;
  const start = ellipsePoint(cx, cy, rx, ry, startAngle);
  const end = ellipsePoint(cx, cy, rx, ry, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return el('path', {
    d: `M ${start.x} ${start.y} A ${rx} ${ry} 0 ${largeArc} 1 ${end.x} ${end.y}`,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'marker-end': marker ? `url(#${markerId(marker)})` : undefined,
    opacity,
  });
}

/** 弧线段：把圆弧采样成折线。包围盒与视觉都可被外部工具精确测量。 */
export function renderArcPath(options: {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  startAngle: number;
  endAngle: number;
  color: string;
  strokeWidth: number;
  opacity?: number;
}): string {
  const { cx, cy, rx, ry, startAngle, endAngle, color, strokeWidth, opacity } = options;
  const steps = Math.max(8, Math.ceil((Math.abs(endAngle - startAngle) / 180) * 48));
  const points: Point[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const angle = startAngle + ((endAngle - startAngle) * i) / steps;
    points.push(ellipsePoint(cx, cy, rx, ry, angle));
  }

  let d = `M ${points[0]!.x} ${points[0]!.y}`;
  for (const point of points.slice(1)) d += ` L ${point.x} ${point.y}`;

  return el('path', {
    d,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    opacity,
  });
}

/** 方向尖角（轴线终端）。沿轴向 size，横向 size/2。 */
export function renderChevron(options: {
  x: number;
  y: number;
  size: number;
  color: string;
  strokeWidth: number;
  direction?: 'right' | 'down';
}): string {
  const { x, y, size, color, strokeWidth, direction = 'right' } = options;
  const half = size / 2;
  const d =
    direction === 'right'
      ? `M ${x - size} ${y - half} L ${x} ${y} L ${x - size} ${y + half}`
      : `M ${x - half} ${y - size} L ${x} ${y} L ${x + half} ${y - size}`;

  return el('path', {
    d,
    fill: 'none',
    stroke: color,
    'stroke-width': strokeWidth,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
}

/** 箭头 marker 定义，供 <defs> 使用。 */
export function arrowDefs(color: string, neutralColor: string): string {
  return [
    el(
      'marker',
      { id: 'arrowhead-neutral', markerWidth: 9, markerHeight: 9, refX: 8, refY: 4.5, orient: 'auto' },
      el('polygon', { points: '0 1, 9 4.5, 0 8', fill: neutralColor }),
    ),
    el(
      'marker',
      { id: 'arrowhead-sketch', markerWidth: 16, markerHeight: 16, refX: 14, refY: 8, orient: 'auto' },
      el('path', { d: 'M2,2 L14,8 L2,14', fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linecap': 'round' }),
    ),
    el(
      'marker',
      { id: 'arrowhead-clean', markerWidth: 12, markerHeight: 12, refX: 11, refY: 6, orient: 'auto' },
      el('polygon', { points: '0 2, 12 6, 0 10', fill: color }),
    ),
  ].join('');
}
