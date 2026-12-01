import type { Point, Rect } from '../../util/geometry.js';
import type { ArcGeometry } from '../../shape/arc.js';
import type { SpacingRoles } from '../spacing.js';

export type { Point, Rect, ArcGeometry };

/**
 * 布局引擎的统一契约。
 * 引擎只产出几何（节点盒、边折线、分组矩形、标签锚点），绘制由 primitives 负责。
 */

export interface EngineNode {
  id: string;
  box: Rect;
  /** 所属分组（最近的一层祖先） */
  groupId?: string;
  /** 扇形节点（旭日图）：给了就用扇形绘制 */
  arc?: ArcGeometry;
}

export interface EngineEdge {
  id: string;
  from: string;
  to: string;
  /** 从起点到终点的折线顶点 */
  points: Point[];
  label?: string;
  /** 标签锚点（引擎给出的推荐位置） */
  labelPoint?: Point;
}

export interface EngineGroup {
  id: string;
  label?: string;
  box: Rect;
  labelPoint?: Point;
  /** 标题带高度（px）：调用方据此缩放标题字号 */
  headerHeight?: number;
  parentId?: string;
  /** 组内直接子节点 id */
  childIds: string[];
  /** 组内直接子分组 id */
  childGroupIds?: string[];
}

export interface EngineLayout {
  nodes: EngineNode[];
  edges: EngineEdge[];
  groups: EngineGroup[];
  /** 轴刻度：时间轴类图表用它画底部分度 */
  axis?: { ticks: { value: number; x: number }[]; plot: Rect };
  /** 布局自身坐标系下的宽高，绘图时据此居中 */
  width: number;
  height: number;
}

export interface EngineNodeSpec {
  id: string;
  width: number;
  height: number;
  /** 收缩下限：文字实际占位，低于它文字装不下 */
  minWidth?: number;
  minHeight?: number;
}

export interface EngineEdgeSpec {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface EngineGroupSpec {
  id: string;
  label?: string;
  /** 父分组 id，缺省为顶层分组 */
  parentId?: string;
  /** 直接子节点 id */
  childIds: string[];
  /** 组内节点并排在同一层 */
  sameRank?: boolean;
}

export interface EngineRequest {
  nodes: EngineNodeSpec[];
  edges: EngineEdgeSpec[];
  groups: EngineGroupSpec[];
  rankdir: 'LR' | 'TB';
  /** 间距系数：密度档位映射而来 */
  spacing: SpacingRoles;
  /** 目标内容区，引擎据此调整间距把图撑开 */
  area: Rect;
}

export interface LayoutEngine {
  readonly name: string;
  layout(request: EngineRequest): EngineLayout;
}
