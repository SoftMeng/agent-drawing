import { normalize } from '../util/color.js';

/**
 * 色族：同一色相的三个角色。
 * 容器用浅底 + 中间调描边，数据标记与小面积点缀用饱和端。
 */
export interface ColorFamily {
  /** 极浅底：容器填充 */
  fill: string;
  /** 中间调描边：容器边界 */
  stroke: string;
  /** 饱和端：小面积点缀 */
  accent: string;
  /** 浅底上的文字色 */
  ink: string;
}

/** 浅底容器上的文字色：中性深灰，任何色底上都可读。 */
export const SURFACE_INK = '#1f2937';

/** 由色相派生色族。浅底恒为极浅，深字恒可读，色相负责区分。 */
export function familyOf(hue: string): ColorFamily {
  return {
    fill: normalize(hue, 0.955),
    stroke: normalize(hue, 0.72, 0.72),
    // 饱和端压到 L0.45：小面积点缀与白底文字共用一档，黄系也能读清
    accent: normalize(hue, 0.45),
    ink: SURFACE_INK,
  };
}
