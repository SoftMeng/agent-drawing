import type { Rect } from '../util/geometry.js';
import type { TextMetrics } from '../text/metrics.js';

/**
 * 文本族的共用件：词号映射、确定性排布、词云分行。
 * 词云 / 标签云 / 关键词地图 都从这里取字号与位置。
 */

export interface WordEntry {
  text: string;
  value: number;
}

export interface WordPlacement {
  text: string;
  /** 文字基线左端 */
  x: number;
  /** 文字基线 */
  y: number;
  fontSize: number;
  width: number;
}

/** 字号映射：数值越大字号越大，按平方根缩放避免大字压倒一切。 */
export function wordSizes(
  entries: WordEntry[],
  metrics: TextMetrics,
  options: { min?: number; max?: number } = {},
): number[] {
  const min = options.min ?? 13;
  const max = options.max ?? 44;
  const values = entries.map((entry) => entry.value);
  const maxValue = Math.max(...values, 1);
  const minValue = Math.min(...values, 0);
  const span = Math.max(maxValue - minValue, 1e-9);
  return entries.map((entry) => {
    const ratio = Math.pow((entry.value - minValue) / span, 0.62);
    const size = min + (max - min) * ratio;
    // 字号按真实字体度量收敛：不超宽就按整字缩
    const width = metrics.width(entry.text, size);
    return width > 0 ? size : min;
  });
}

/**
 * 确定性词排布：按字号分行，行内从左到右排满即换行。
 * 同输入同输出，不依赖随机数。
 */
export function packWords(
  entries: WordEntry[],
  sizes: number[],
  area: Rect,
  metrics: TextMetrics,
  options: { gap?: number; lineRatio?: number; fill?: number; maxSize?: number } = {},
): WordPlacement[] {
  const gap = options.gap ?? 14;
  const lineRatio = options.lineRatio ?? 1.32;
  const fill = options.fill ?? 0.3;

  const order = entries
    .map((entry, index) => ({ entry, index, size: sizes[index] ?? 13 }))
    .sort((a, b) => (b.size - a.size) || a.entry.text.localeCompare(b.entry.text));

  // 字号整体缩放：让文字面积占满画布，版面才不空
  const areaOf = (scale: number): number =>
    order.reduce(
      (sum, item) => sum + metrics.width(item.entry.text, item.size * scale) * item.size * scale * 1.25,
      0,
    );
  const target = area.width * area.height * fill;
  const scale = Math.sqrt(target / Math.max(1, areaOf(1)));

  const maxSize = options.maxSize ?? 96;
  const measured = order.map((item) => {
    const size = Math.min(item.size * scale, maxSize);
    return { ...item, size, width: metrics.width(item.entry.text, size) };
  });

  const rows: { items: typeof measured; height: number }[] = [];
  let current: typeof measured = [];
  let cursor = 0;
  let rowHeight = 0;

  for (const item of measured) {
    if (current.length > 0 && cursor + item.width > area.width) {
      rows.push({ items: current, height: rowHeight });
      current = [];
      cursor = 0;
      rowHeight = 0;
    }
    current.push(item);
    cursor += item.width + gap;
    rowHeight = Math.max(rowHeight, item.size * lineRatio);
  }
  if (current.length > 0) rows.push({ items: current, height: rowHeight });

  const totalHeight = rows.reduce((sum, row) => sum + row.height, 0);
  const originY = area.y + Math.max(0, (area.height - totalHeight) / 2);

  const placements: WordPlacement[] = [];
  let y = originY;
  rows.forEach((row) => {
    const rowWidth = row.items.reduce((sum, item) => sum + item.width + gap, 0) - gap;
    // 每行居中，整体成云
    const offset = Math.max(0, (area.width - rowWidth) / 2);
    let x = area.x + offset;
    const baseline = y + row.items.reduce((max, item) => Math.max(max, item.size), 0) * 0.78;
    for (const item of row.items) {
      placements.push({
        text: item.entry.text,
        x,
        y: baseline,
        fontSize: item.size,
        width: item.width,
      });
      x += item.width + gap;
    }
    y += row.height;
  });

  return placements;
}

