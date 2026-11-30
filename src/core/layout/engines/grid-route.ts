import type { Point, Rect } from '../../util/geometry.js';

/**
 * 矩阵布局的走线：卡片之间的正交折线。
 * 障碍含卡片与各级标题带；走廊在卡片行间空档里按「压卡张数 + 绕行距离」选。
 */
/** 出卡后的水平引出长度：让拐角离开卡片边缘。 */
const STUB = 12;

/**
 * 卡片之间的走线：全正交。
 * 同行直连；跨行先横向引出，竖段走卡片列间隙，横段走行间空档，再横向入卡。
 * 走廊按「压卡张数主导 + 绕行距离」打分取最优 —— 宁可绕远，不从卡片底下过。
 * 标题带单独计权：压标题比压卡片严重得多。
 */
export function routeBetween(from: Rect, to: Rect, obstacles: Rect[], titles: Rect[] = []): Point[] {
  const fromRight = to.x + to.width / 2 >= from.x + from.width / 2;
  const exit = {
    x: fromRight ? from.x + from.width : from.x,
    y: from.y + from.height / 2,
  };
  const entry = {
    x: fromRight ? to.x : to.x + to.width,
    y: to.y + to.height / 2,
  };
  if (Math.abs(exit.y - entry.y) < 1) return [exit, entry];

  const leave = { x: fromRight ? exit.x + STUB : exit.x - STUB, y: exit.y };
  const enter = { x: fromRight ? entry.x - STUB : entry.x + STUB, y: entry.y };

  const others = obstacles.filter((box) => box !== from && box !== to);
  const corridor = bestCorridor(leave, enter, others, titles);
  const y = corridor ?? (exit.y + entry.y) / 2;
  return [exit, leave, { x: leave.x, y }, { x: enter.x, y }, enter, entry];
}

/** 线段是否穿过矩形（slab 法，贴边擦过不算）。 */
function segmentCrossesBox(start: Point, end: Point, box: Rect): boolean {
  const left = box.x + 1;
  const right = box.x + box.width - 1;
  const top = box.y + 1;
  const bottom = box.y + box.height - 1;

  let enter = 0;
  let leave = 1;
  for (const [from, delta, low, high] of [
    [start.x, end.x - start.x, left, right],
    [start.y, end.y - start.y, top, bottom],
  ] as const) {
    if (Math.abs(delta) < 1e-9) {
      if (from <= low || from >= high) return false;
      continue;
    }
    const atLow = (low - from) / delta;
    const atHigh = (high - from) / delta;
    enter = Math.max(enter, Math.min(atLow, atHigh));
    leave = Math.min(leave, Math.max(atLow, atHigh));
    if (enter > leave) return false;
  }
  return true;
}

/** 一条折线一共压到几张卡片。 */
function crossings(points: Point[], obstacles: Rect[]): number {
  let count = 0;
  for (let i = 1; i < points.length; i += 1) {
    for (const box of obstacles) {
      if (segmentCrossesBox(points[i - 1]!, points[i]!, box)) count += 1;
    }
  }
  return count;
}

/**
 * 在卡片行与行之间的空档里挑走廊。
 * 候选是所有空档的中点，得分 = 压标题张数（主导）+ 压卡张数 + 绕行距离。
 */
function bestCorridor(from: Point, to: Point, obstacles: Rect[], titles: Rect[]): number | undefined {
  const spans = [...obstacles, ...titles]
    .map((box) => ({ top: box.y, bottom: box.y + box.height }))
    .sort((a, b) => a.top - b.top);
  if (spans.length === 0) return undefined;

  const gaps: number[] = [];
  let cursor: number | undefined;
  for (const span of spans) {
    if (cursor !== undefined && span.top > cursor) gaps.push((cursor + span.top) / 2);
    cursor = cursor === undefined ? span.bottom : Math.max(cursor, span.bottom);
  }
  if (gaps.length === 0) return undefined;

  const midY = (from.y + to.y) / 2;
  let best: number | undefined;
  let bestCost = Number.POSITIVE_INFINITY;
  for (const y of gaps) {
    const path: Point[] = [from, { x: from.x, y }, { x: to.x, y }, to];
    const cost =
      crossings(path, titles) * 200_000 + crossings(path, obstacles) * 10_000 + Math.abs(y - midY);
    if (cost < bestCost) {
      best = y;
      bestCost = cost;
    }
  }
  return best;
}
