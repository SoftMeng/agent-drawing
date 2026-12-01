import type { EngineLayout, EngineNode } from './types.js';
import type { Rect } from './types.js';
import type { SpacingRoles } from '../spacing.js';

export interface VTimelineItemSpec {
  id: string;
  label: string;
  description?: string;
}

export interface VTimelineRequest {
  items: VTimelineItemSpec[];
  area: Rect;
  spacing: SpacingRoles;
}

/** 轴线与卡片之间的距离。 */
const AXIS_X = 46;
/** 轴线到卡片的间距。 */
const CARD_GAP = 28;

/**
 * 纵向时间线：事件沿一条竖轴自上而下排开，卡片挂在轴线右侧。
 */
export function layoutVTimeline(request: VTimelineRequest): EngineLayout {
  const { area, items } = request;
  const count = Math.max(1, items.length);
  const step = area.height / count;
  const cardHeight = Math.min(96, Math.max(48, step - 18));

  const nodes: EngineNode[] = items.map((item, index) => ({
    id: item.id,
    box: {
      x: area.x + AXIS_X + CARD_GAP,
      y: area.y + step * index + (step - cardHeight) / 2,
      width: Math.min(area.width - AXIS_X - CARD_GAP, 520),
      height: cardHeight,
    },
  }));

  return {
    nodes,
    edges: [],
    groups: [],
    width: area.width,
    height: area.height,
  };
}
