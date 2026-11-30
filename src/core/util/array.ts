/** 循环取数组元素，越界自动回绕。避免到处写 `arr[i % arr.length]`。 */
export function cycle<T>(items: readonly T[], index: number): T {
  if (items.length === 0) throw new Error('cycle: empty array');
  const i = ((index % items.length) + items.length) % items.length;
  return items[i] as T;
}

/** 按权重从数组取一个元素，权重非正数视为不参与抽取。 */
export function weighted<T>(items: readonly T[], weights: readonly number[], random: number): T {
  const total = weights.reduce((sum, w) => sum + Math.max(0, w), 0);
  if (total <= 0) return items[0] as T;
  let acc = random * total;
  for (let i = 0; i < items.length; i++) {
    acc -= Math.max(0, weights[i] ?? 0);
    if (acc <= 0) return items[i] as T;
  }
  return items[items.length - 1] as T;
}
