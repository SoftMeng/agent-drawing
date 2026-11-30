import type { Density, Direction, HeightClass, SizeClass } from './vocabulary.js';

export type { Density, Direction, HeightClass, SizeClass } from './vocabulary.js';

export interface NodeSizeHint {
  id: string;
  width?: SizeClass;
  height?: HeightClass;
}

/** 布局意图词表：AI 或调用方以语义档位表达排版决策，像素翻译由布局解析器完成。 */
export interface LayoutSpec {
  density?: Density;
  direction?: Direction;
  /** 需要突出的条目 id，按优先级排列 */
  emphasis?: string[];
  nodeSizes?: NodeSizeHint[];
}
