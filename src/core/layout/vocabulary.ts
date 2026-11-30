/** 布局词表的事实源：AI 提示词、CLI 校验、MCP schema 全部从这里派生。 */

export const DENSITIES = ['compact', 'balanced', 'spacious'] as const;
export const DIRECTIONS = ['horizontal', 'vertical'] as const;
export const SIZE_CLASSES = ['narrow', 'normal', 'wide'] as const;
export const HEIGHT_CLASSES = ['short', 'normal', 'tall'] as const;

export type Density = (typeof DENSITIES)[number];
export type Direction = (typeof DIRECTIONS)[number];
export type SizeClass = (typeof SIZE_CLASSES)[number];
export type HeightClass = (typeof HEIGHT_CLASSES)[number];

export interface LayoutVocabularyEntry {
  key: string;
  values: string;
  hint: string;
}

export const LAYOUT_VOCABULARY: LayoutVocabularyEntry[] = [
  {
    key: 'density',
    values: DENSITIES.join(' | '),
    hint: '整体疏密。条目多、需要压缩时用 compact；想让画面呼吸开用 spacious',
  },
  {
    key: 'direction',
    values: DIRECTIONS.join(' | '),
    hint: '主流向。横向铺开用 horizontal，纵向推进用 vertical',
  },
  {
    key: 'emphasis',
    values: '条目 id 数组',
    hint: '需要突出的条目 id，按重要性排列，最多 3 个',
  },
  {
    key: 'nodeSizes',
    values: '{ id, width, height }',
    hint: '个别节点的尺寸档位：width 用 narrow|normal|wide，height 用 short|normal|tall',
  },
];
