import type { Rect } from '../util/geometry.js';

/**
 * 主流向：横排（LR）或竖排（TB）。
 * 缺省按画布比例选 —— 宽画布横排，窄画布竖排。
 */
export function pickRankdir(direction: 'horizontal' | 'vertical' | undefined, area: Rect): 'LR' | 'TB' {
  if (direction === 'vertical') return 'TB';
  if (direction === 'horizontal') return 'LR';
  return area.width > area.height ? 'LR' : 'TB';
}
