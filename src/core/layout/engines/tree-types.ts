import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface TreeNodeSpec {
  id: string;
  label: string;
  description?: string;
  /** 父节点 id；缺省为根 */
  parentId?: string;
  /** 与父节点之间那条边的标签（决策树的「是 / 否」） */
  edgeLabel?: string;
  /** 面积占比，仅 Treemap / Sunburst 需要 */
  value?: number;
}

export interface TreeRequest {
  nodes: TreeNodeSpec[];
  area: Rect;
  /** 间距系数：密度档位映射而来 */
  spacing: SpacingRoles;
  /** 展开方向：竖向（组织架构树）/ 横向（思维导图、横向树） */
  direction?: 'vertical' | 'horizontal';
  /** 文字宽度实测：节点尺寸按真实字体算，缺省用经验表 */
  measure?: (text: string, fontSize: number) => number;
}
