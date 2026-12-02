import type { DiagramData } from '../types.js';
import type { LayoutSpec } from '../layout/types.js';
import type { ResolvedRenderOptions } from '../render-options.js';
import type { Rng } from '../util/rng.js';
import type { Point, Rect } from '../util/geometry.js';
import type { ArrowMarker } from '../primitives/connector.js';
import type { TextMetrics } from '../text/metrics.js';

export type { Point, Rect };

/** 图表渲染上下文：唯一的样式事实源，图表从这里取派生值而不是自己推导。 */
export interface ChartContext {
  data: DiagramData;
  options: ResolvedRenderOptions;
  /** 合并后的布局意图 */
  hints: LayoutSpec;
  rng: Rng;
  /** 内容区：标题带以下、底边距以上的可绘制区域 */
  area: Rect;
  /** 内容区中心 */
  center: Point;
  marker: ArrowMarker;
  /** 当前主题的真实字体度量：排版按它算，渲染按随包字体走 */
  metrics: TextMetrics;
  color(index: number): string;
  /** 依填充亮度返回可读的文字色：深底给白字，浅底给中性深字 */
  ink(fill: string): string;
  emphasized(id: string): boolean;
  /** 标题带（尊重 showTitle） */
  title(): string;
}

export type ChartRenderer = (ctx: ChartContext) => string;

export type DataShape = 'items' | 'table' | 'graph' | 'arch';

/** 数据形态的中文说明：AI 提示词与目录共用一份说法。 */
export const DATA_SHAPE_LABEL: Record<DataShape, string> = {
  items: '条目列表',
  table: '表格',
  graph: '图结构',
  arch: '分区架构',
};

/**
 * 图表类型的自描述定义：registry 从中派生类型清单、目录、AI 提示词、枚举。
 * 新增图表类型 = 新增一个这样的文件。
 */
export interface ChartDefinition<T extends string = string> {
  type: T;
  name: string;
  use: string;
  fields: string;
  dataShape: DataShape;
  render: ChartRenderer;
}
