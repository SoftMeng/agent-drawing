/**
 * 设计度量：跨图表复用的视觉事实。
 * 颜色与字体在 core/theme/，布局意图词表在 core/layout/。
 */
import type { Rect } from '../util/geometry.js';

export type { Rect } from '../util/geometry.js';

export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const FONT = {
  title: 28,
  titleHandDrawn: 32,
  nodeLabel: 21,
  nodeLabelLarge: 22,
  nodeDesc: 14,
  badge: 16,
  tableHead: 16,
  tableCell: 15,
  edgeLabel: 14,
  axisLabel: 13,
  archItem: 14,
  /** 卡片字号的读得清下限：再窄就截断文字，不缩到看不清。 */
  archItemMin: 11,
  archGroup: 17,
  archZone: 19,
  /** 架构图分组标题：比分区标题低一档，层级才分得开 */
  archGroupTitle: 13,
} as const;

export const RADIUS = {
  panel: 10,
  node: 12,
  focus: 14,
} as const;

export const STROKE = {
  hairline: 1,
  normal: 1.5,
  strong: 2.5,
} as const;

/** 标题带高度：所有内容从这条线以下开始。 */
export const TITLE_BAND = 104;
/** 左右边距：内容不贴画布边缘。 */
export const SIDE_MARGIN = 72;
/** 底部边距：内容不贴画布底边。 */
export const BOTTOM_MARGIN = 56;

/** 内容区：标题带以下、左右边距以外的可绘制区域。 */
export function contentArea(width: number, height: number): Rect {
  return {
    x: SIDE_MARGIN,
    y: TITLE_BAND,
    width: Math.max(0, width - SIDE_MARGIN * 2),
    height: Math.max(0, height - TITLE_BAND - BOTTOM_MARGIN),
  };
}

/** 把一段区间按比例夹取到上下限内。 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
