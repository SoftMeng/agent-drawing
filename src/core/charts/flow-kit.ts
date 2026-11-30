import type { Rect } from '../util/geometry.js';
import type { Point } from '../util/geometry.js';

/**
 * 流向族的共用件：流带分层、曲线采样、缎带轮廓。
 * 河流图 / 主题流图 / 流带 / 环形桑基 都从这里取几何。
 */

export interface FlowSeries {
  name: string;
  values: number[];
}

/** 一条流带：闭合轮廓（上缘 + 下缘反向）与总量。 */
export interface FlowLayer {
  name: string;
  points: Point[];
  value: number;
  /** 上缘采样点：标签与引线用 */
  top: Point[];
  /** 下缘采样点：判断带宽用 */
  bottom: Point[];
}

export interface FlowMode {
  /** zero：贴底堆叠；silhouette：居中对称；river：沿波浪基线堆叠 */
  mode?: 'zero' | 'silhouette' | 'river';
  /** river 模式的波浪振幅 */
  amplitude?: number;
}

/**
 * 流带分层：把若干系列堆叠成带状层。
 * 三种模式对应三种读法 —— 总量、构成、流动。
 */
export function flowLayers(series: FlowSeries[], area: Rect, options: FlowMode = {}): FlowLayer[] {
  const mode = options.mode ?? 'zero';
  const amplitude = options.amplitude ?? area.height * 0.08;
  const length = series[0]?.values.length ?? 0;
  if (length === 0 || series.length === 0) return [];

  const totals = Array.from({ length }, (_, index) =>
    series.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0),
  );
  const maxTotal = Math.max(...totals, 1);
  const wave = (index: number): number => {
    if (mode !== 'river') return 0;
    const t = length > 1 ? index / (length - 1) : 0;
    return amplitude * Math.sin(t * Math.PI * 2.1);
  };

  const scale =
    mode === 'river'
      ? (area.height - amplitude * 2) / maxTotal
      : area.height / maxTotal;
  const stepX = length > 1 ? area.width / (length - 1) : 0;
  const xAt = (index: number): number => area.x + stepX * index;

  // 每层的上下缘
  const stacks = series.map(() => ({ bottom: [] as number[], top: [] as number[] }));
  const running = new Array(length).fill(0);
  series.forEach((entry, seriesIndex) => {
    for (let index = 0; index < length; index += 1) {
      const value = entry.values[index] ?? 0;
      const base = running[index]!;
      const bottom = mode === 'zero' ? base : base - totals[index]! / 2;
      stacks[seriesIndex]!.bottom.push(bottom);
      stacks[seriesIndex]!.top.push(bottom + value);
      running[index] = base + value;
    }
  });

  const toY = (value: number, index: number): number => {
    const base = mode === 'zero' ? area.y + area.height : area.y + area.height / 2;
    return base - value * scale + wave(index);
  };

  return series.map((entry, seriesIndex) => {
    const top = stacks[seriesIndex]!.top.map((value, index) => ({
      x: xAt(index),
      y: toY(value, index),
    }));
    const bottom = stacks[seriesIndex]!.bottom.map((value, index) => ({
      x: xAt(index),
      y: toY(value, index),
    }));
    const topSmooth = smoothPoints(top);
    const bottomSmooth = smoothPoints(bottom);
    return {
      name: entry.name,
      value: entry.values.reduce((sum, value) => sum + value, 0),
      top: topSmooth,
      bottom: bottomSmooth,
      points: [...topSmooth, ...bottomSmooth.reverse()],
    };
  });
}

/** Catmull-Rom 采样：折线变顺滑曲线，仍是可精确测量的折线。 */
export function smoothPoints(points: Point[], samples = 6): Point[] {
  if (points.length < 3) return points;
  const result: Point[] = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)]!;
    const p1 = points[index]!;
    const p2 = points[index + 1]!;
    const p3 = points[Math.min(points.length - 1, index + 2)]!;
    for (let step = 0; step < samples; step += 1) {
      const t = step / samples;
      const t2 = t * t;
      const t3 = t2 * t;
      result.push({
        x:
          0.5 *
          (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  result.push(points[points.length - 1]!);
  return result;
}

/** 缎带轮廓：两条边界合成闭合多边形。 */
export function ribbonOutline(top: Point[], bottom: Point[]): Point[] {
  return [...top, ...[...bottom].reverse()];
}

/** 环形布局：节点按序均分圆周，返回每个节点的角度与半径位置。 */
export function circleLayout(
  count: number,
  cx: number,
  cy: number,
  radius: number,
  startAngle = -90,
): { x: number; y: number; angle: number }[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = startAngle + (360 / count) * index;
    const rad = (angle * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius, angle };
  });
}

/** 两点之间的贝塞尔采样（沿圆弧插值）：环形流向的弧线用。 */
export function arcBetween(
  from: { x: number; y: number },
  to: { x: number; y: number },
  bend = 0.28,
  samples = 16,
): Point[] {
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const controlX = midX - dy * bend;
  const controlY = midY + dx * bend;
  const points: Point[] = [];
  for (let step = 0; step <= samples; step += 1) {
    const t = step / samples;
    const u = 1 - t;
    points.push({
      x: u * u * from.x + 2 * u * t * controlX + t * t * to.x,
      y: u * u * from.y + 2 * u * t * controlY + t * t * to.y,
    });
  }
  return points;
}

export interface ChordArc {
  name: string;
  start: number;
  end: number;
}

/** 弦图弧段：按节点总量分配角度区间。 */
export function chordArcs(names: string[], totals: Map<string, number>): { arcs: ChordArc[]; grand: number } {
  const grand = [...totals.values()].reduce((sum, value) => sum + value, 0) || 1;
  const arcs: ChordArc[] = [];
  let cursor = -90;
  for (const name of names) {
    const sweep = 360 * ((totals.get(name) ?? 0) / grand);
    arcs.push({ name, start: cursor, end: cursor + sweep });
    cursor += sweep;
  }
  return { arcs, grand };
}

/** 弦带多边形：源弧段子区间 → 目标弧段子区间。 */
export function chordRibbon(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  sourceStart: number,
  sweep: number,
  targetStart: number,
  steps = 10,
): Point[] {
  const point = (radius: number, angle: number): Point => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + Math.cos(rad) * radius, y: cy + Math.sin(rad) * radius };
  };
  const outer: Point[] = [];
  const inner: Point[] = [];
  for (let step = 0; step <= steps; step += 1) {
    const angle = sourceStart + (sweep * step) / steps;
    outer.push(point(rOuter, angle));
    inner.unshift(point(rInner, angle));
  }
  const target: Point[] = [];
  for (let step = 0; step <= steps; step += 1) {
    target.push(point(rOuter, targetStart + (sweep * step) / steps));
  }
  return [...outer, ...target.reverse(), ...inner];
}
