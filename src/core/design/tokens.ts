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
  /** 面板：贴边容器，克制的小圆角 */
  panel: 10,
  /** 节点：流程图的方块 */
  node: 12,
  /** 浮起卡片：信息卡、瓦片 */
  card: 20,
  focus: 14,
} as const;

/** 圆角相对短边的比例：小尺寸按比例缩放，大尺寸封顶。 */
export const RADIUS_RATIO = 0.15;

/** 相对圆角：随尺寸缩放，以 RADIUS[kind] 为上限。 */
export function radiusFor(width: number, height: number, kind: keyof typeof RADIUS = 'card'): number {
  return Math.min(Math.min(width, height) * RADIUS_RATIO, RADIUS[kind]);
}

/** 文字内边距：容器文字距边的统一距离。 */
export const TEXT = {
  inset: 10,
} as const;

/** 落影：浮起容器的垫底投影。偏移小、透明度低，不喧宾夺主。 */
export const SHADOW = {
  dx: 2,
  dy: 3,
  alpha: 0.06,
  /** 落影色：偏冷的近黑，不用纯黑 */
  ink: '#0f172a',
} as const;

/** 箭头尖端与目标形状的间距：尖端不压住目标边缘。 */
export const ARROW_GAP = 4;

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

/** 内容区：标题带以下、左右边距以外的可绘制区域。border 是额外留白（画布尺寸不变）。 */
export function contentArea(width: number, height: number, border = 0): Rect {
  return {
    x: SIDE_MARGIN + border,
    y: TITLE_BAND + border,
    width: Math.max(0, width - SIDE_MARGIN * 2 - border * 2),
    height: Math.max(0, height - TITLE_BAND - BOTTOM_MARGIN - border * 2),
  };
}

/** 把一段区间按比例夹取到上下限内。 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
