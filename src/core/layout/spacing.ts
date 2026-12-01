import type { Density } from './vocabulary.js';
import type { LayoutSpec } from './types.js';

/**
 * 间距角色：同一张图里，间距按「关系」分档，而不是一个乘性系数。
 *
 * - node  层内：相邻节点 / 卡片 / 格子之间
 * - layer 层间：相邻层 / 行 / 阶段之间
 * - group 层级间：相邻分组 / 分区 / 车道之间
 * - edge  边间：平行边之间
 *
 * 数值是倍率，各家族自己的基数不变（卡片 14px、矩阵格距 20px、层间距 78px…）。
 * balanced 全为 1 —— 默认输出与引入本模型之前逐像素一致。
 */
export interface SpacingRoles {
  node: number;
  layer: number;
  group: number;
  edge: number;
}

/**
 * 密度档位 → 角色倍率。
 *
 * compact 挤的是层内（×0.62），层间基本不动（×0.92）—— 层次感不塌。
 * spacious 层内涨最多（×1.45），层间次之（×1.3）—— 疏朗先给同层相邻元素。
 */
export const SPACING_ROLES: Record<Density, SpacingRoles> = {
  compact: { node: 0.62, layer: 0.92, group: 0.84, edge: 0.7 },
  balanced: { node: 1, layer: 1, group: 1, edge: 1 },
  spacious: { node: 1.45, layer: 1.3, group: 1.22, edge: 1.3 },
};

/** 布局意图 → 间距角色倍率。 */
export function spacingFor(hints?: LayoutSpec): SpacingRoles {
  return SPACING_ROLES[hints?.density ?? 'balanced'];
}
