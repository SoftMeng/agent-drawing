import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface GridItemSpec {
  id: string;
  label: string;
  description?: string;
  /** 卡片下限：文字实际占位，布局不会比它更窄 */
  minWidth: number;
  minHeight: number;
}

export interface GridGroupSpec {
  id: string;
  /** 空标签表示该分组没有标题行 */
  label: string;
  items: GridItemSpec[];
  /** 每行列数；缺省按接近正方形排布 */
  columns?: number;
}

export interface GridZoneSpec {
  id: string;
  label: string;
  groups: GridGroupSpec[];
  /** 分组的排布列数；缺省为一列竖排 */
  columns?: number;
}

/** 通栏层：横跨整幅宽度，位于分区之下。 */
export interface GridBandSpec {
  id: string;
  label: string;
  items: GridItemSpec[];
}

export interface GridEdgeSpec {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface GridRequest {
  zones: GridZoneSpec[];
  bands: GridBandSpec[];
  edges: GridEdgeSpec[];
  area: Rect;
  /** 间距系数：密度档位映射而来 */
  spacing: SpacingRoles;
}
