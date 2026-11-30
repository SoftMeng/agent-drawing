/**
 * 分布族的共用件：分位数、箱线统计、核密度、蜂群排布、分箱计数。
 * 小提琴 / 雨云 / 山脊 / 箱线 / 蜂群等类型都从这里取统计量，
 * 类型文件只写自己的数据形状与画面。
 */

/** 箱线统计量。 */
export interface BoxStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  /** 四分位距 */
  iqr: number;
}

/** 分位数：线性插值。 */
export function quantile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = (sorted.length - 1) * p;
  const low = Math.floor(index);
  const high = Math.ceil(index);
  return sorted[low]! + (sorted[high]! - sorted[low]!) * (index - low);
}

/** 箱线统计量：输入可以是任意顺序。 */
export function boxStats(values: number[]): BoxStats {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  return {
    min: sorted[0] ?? 0,
    q1,
    median: quantile(sorted, 0.5),
    q3,
    max: sorted[sorted.length - 1] ?? 0,
    iqr: q3 - q1,
  };
}

/** 核密度的一个采样点。 */
export interface DensityPoint {
  value: number;
  weight: number;
}

/** 核密度估计：高斯核，带宽取 Silverman 经验值。range 限定采样区间，曲线不会超出坐标轴。 */
export function density(
  values: number[],
  samples = 48,
  range?: { min: number; max: number },
): DensityPoint[] {
  if (values.length === 0) return [];
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance =
    values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / Math.max(1, values.length);
  const sigma = Math.sqrt(variance) || 1;
  const bandwidth = Math.max(1e-3, 1.06 * sigma * values.length ** -0.2);
  const low = range ? range.min : Math.min(...values) - bandwidth * 1.5;
  const high = range ? range.max : Math.max(...values) + bandwidth * 1.5;
  const step = (high - low) / (samples - 1 || 1);

  const points: DensityPoint[] = [];
  for (let i = 0; i < samples; i += 1) {
    const point = low + step * i;
    const weight = values.reduce(
      (sum, value) => sum + Math.exp(-((point - value) ** 2) / (2 * bandwidth * bandwidth)),
      0,
    );
    points.push({ value: point, weight });
  }
  return points;
}

/**
 * 蜂群排布：x 相近的点上下错开，互不重叠。
 * 返回每个点相对基线的纵向偏移。
 */
export function swarmOffsets(xs: number[], radius: number): number[] {
  const step = radius * 2;
  const placed: { x: number; y: number }[] = [];
  const offsets: number[] = [];

  for (const x of xs) {
    let y = 0;
    let level = 0;
    while (placed.some((point) => Math.abs(point.x - x) < step && Math.abs(point.y - y) < step)) {
      level += 1;
      y = level % 2 === 1 ? -Math.ceil(level / 2) * step : Math.ceil(level / 2) * step;
    }
    placed.push({ x, y });
    offsets.push(y);
  }
  return offsets;
}

/** 等宽分箱的计数。 */
export interface Bin {
  min: number;
  max: number;
  count: number;
}

export function binCounts(values: number[], bins: number): Bin[] {
  if (values.length === 0) return [];
  const low = Math.min(...values);
  const high = Math.max(...values);
  const width = (high - low) / Math.max(1, bins) || 1;
  const result: Bin[] = Array.from({ length: Math.max(1, bins) }, (_, index) => ({
    min: low + width * index,
    max: low + width * (index + 1),
    count: 0,
  }));
  for (const value of values) {
    const index = Math.min(result.length - 1, Math.floor((value - low) / width));
    result[index]!.count += 1;
  }
  return result;
}
