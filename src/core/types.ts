import type { LayoutSpec } from './layout/types.js';

export interface DiagramItem {
  id: string;
  label: string;
  description?: string;
  value?: number;
  /** 指标的展示文本（带单位），仅 KPI 卡这类「大数字」图用 */
  metric?: string;
  /** 持续时长（甘特图用） */
  duration?: number;
  /** 第二维度数值（象限图 / 气泡散点用） */
  secondary?: number;
  parentId?: string;
  group?: string;
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export type GraphNodeType = 'start' | 'end' | 'process' | 'decision';

export interface GraphNode {
  id: string;
  label: string;
  description?: string;
  type?: GraphNodeType;
  /** 节点量级：桑基图按它定流量 */
  value?: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  label?: string;
  /** 关系量级：桑基图按它定缎带宽度 */
  value?: number;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface ArchItem {
  id: string;
  label: string;
  description?: string;
  /** 图标名（lucide 子集，见 core/theme/icons.ts） */
  icon?: string;
}

export interface ArchGroup {
  id: string;
  label: string;
  items: ArchItem[];
  /** 组内条目的排布列数；缺省按接近正方形排布 */
  columns?: number;
}

export interface ArchZone {
  id: string;
  label: string;
  groups: ArchGroup[];
  /** 分组的排布列数；缺省为一列竖排 */
  columns?: number;
}

/** 通栏层：横跨整幅宽度，位于分区之下。 */
export interface ArchBand {
  id: string;
  label: string;
  items: ArchItem[];
}

export interface ArchData {
  zones: ArchZone[];
  bands: ArchBand[];
  edges: GraphEdge[];
}

export interface DiagramData {
  title: string;
  items: DiagramItem[];
  tableData?: TableData;
  graphData?: GraphData;
  archData?: ArchData;
  /** 布局意图：AI 或调用方以语义档位表达排版决策 */
  layout?: LayoutSpec;
}

/** 字体二元组：拉丁与 CJK 分列，避免单一字体无法同时覆盖两种文字。 */
export interface FontPair {
  id: string;
  name: string;
  latin: string;
  cjk: string;
}

export interface Theme {
  id: string;
  name: string;
  fontId: string;
  primaryColor: string;
  secondaryColor: string;
  /** 中性色：坐标轴刻度、次要文字 */
  mutedColor: string;
  /** 语义色：下降、负值、告警 */
  dangerColor: string;
  backgroundColor: string;
  strokeWidth: number;
  isHandDrawn: boolean;
}

export type TextBehavior = 'truncate' | 'shrink' | 'wrap';
