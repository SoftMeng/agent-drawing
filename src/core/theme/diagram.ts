/**
 * 架构图视觉语言：中性底 + 深色字 + 彩色只留给图标。
 *
 * 与流程图那套「主题色填充 + 主题色描边 + 主题色文字」是两套语言，不共用。
 * 架构图是信息图：底色极浅、描边近乎不可见、文字深灰，分区靠结构与图标区分。
 */
export const DIAGRAM = {
  /** 分区底色 */
  panelFill: '#fbfbfc',
  /** 分区描边：几乎看不见 */
  panelStroke: '#eeeef1',
  /** 分组底色：比卡片深半档，让白卡片浮起来 */
  groupFill: '#f7f7f9',
  /** 分组描边 */
  groupStroke: '#f0f0f3',
  /** 卡片底色 */
  cardFill: '#ffffff',
  /** 卡片描边：浅灰 */
  cardStroke: '#e3e3e9',
  /** 卡片文字：深灰，不用主题色 */
  cardInk: '#3f3f46',
  /** 卡片副文：实色浅灰，小字也要读得清 */
  cardDescInk: '#6b7280',
  /** 分区标题：近黑 */
  zoneInk: '#18181b',
  /** 分组标题：中性灰 */
  groupInk: '#52525b',
  /** 连线 */
  connector: '#9a9aa8',
  /** 连线标签 */
  connectorInk: '#5f5f6b',
} as const;

/** 分区底色：冷色系，混白后极淡。 */
export const PANEL_ACCENTS = ['#5b7cfa', '#7d6bd6', '#3fa796', '#4a90a4'] as const;

/** 图标色：多彩，按条目轮转，小面积使用。 */
export const ICON_ACCENTS = [
  '#5b7cfa',
  '#e08a4b',
  '#7d6bd6',
  '#3fa796',
  '#d1628b',
  '#4a90a4',
] as const;

/** 卡片内边距。 */
export const CARD_PADDING = 8;
/** 图标边长。 */
export const ICON_SIZE = 16;
/** 图标与文字的间距。 */
export const ICON_GAP = 7;
