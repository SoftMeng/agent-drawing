/** 把 count 个条目按行均衡分配：各性行数差不超过 1，靠前的行多承担。 */
export function distributeRows(count: number, maxCols: number): number[] {
  if (count <= 0 || maxCols <= 0) return [];
  const rows = Math.max(1, Math.ceil(count / maxCols));
  const base = Math.floor(count / rows);
  const remainder = count % rows;
  return Array.from({ length: rows }, (_, row) => base + (row < remainder ? 1 : 0));
}

/** 按权重把可用宽度分配给各条目：权重是相对关系，不必归一。 */
export function distributeWidths(total: number, gap: number, weights: number[]): number[] {
  const sum = weights.reduce((acc, weight) => acc + weight, 0) || 1;
  const usable = Math.max(0, total - gap * (weights.length - 1));
  return weights.map((weight) => (usable * weight) / sum);
}
