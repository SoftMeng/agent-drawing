import type { Rect } from './types.js';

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
  spacing: number;
  /** 展开方向：竖向（组织架构树）/ 横向（思维导图、横向树） */
  direction?: 'vertical' | 'horizontal';
}
