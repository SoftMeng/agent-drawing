import type { EngineGroup, EngineLayout, EngineNode, Rect } from './types.js';
import { clamp } from '../../design/tokens.js';
import type { SpacingRoles } from '../spacing.js';

export interface BoardItemSpec {
  id: string;
  label: string;
  description?: string;
  /** 文字实际占位：布局不会把卡片缩到装不下文字 */
  minWidth: number;
  minHeight: number;
}

export interface BoardLaneSpec {
  id: string;
  label: string;
  items: BoardItemSpec[];
}

export interface BoardRequest {
  lanes: BoardLaneSpec[];
  area: Rect;
  /** 间距系数：密度档位映射而来 */
  spacing: SpacingRoles;
  /** 卡片沿车道横向排布（泳道）还是纵向堆叠（看板列） */
  cardsAlong: 'row' | 'column';
  /** 泳道标题列宽；缺省按设计度量，单车道可传 0 */
  laneLabelWidth?: number;
  /** 卡片高度上限：看板与指标卡各有各的体量 */
  maxCardHeight?: number;
  /** 卡片宽度上限 */
  maxCardWidth?: number;
}

/** 车道标题条高度。 */
const HEADER_H = 36;
/** 车道内边距。 */
const LANE_PAD = 12;
/** 卡片之间的间隙。 */
const CARD_GAP = 14;
/** 泳道标题列宽。 */
const LABEL_W = 116;

/**
 * 看板 / 泳道布局：若干条车道，每条车道一列卡片或一行卡片。
 * 卡片尺寸按可用空间一次解出，车道数与卡片数变化时版面都撑得满。
 */
export function layoutBoard(request: BoardRequest): EngineLayout {
  const { area, lanes } = request;
  const laneCount = Math.max(1, lanes.length);
  const gap = Math.max(8, Math.round(24 * request.spacing.group));
  const cardGap = Math.max(6, Math.round(CARD_GAP * request.spacing.node));
  const maxItems = Math.max(1, ...lanes.map((lane) => lane.items.length));

  const nodes: EngineNode[] = [];
  const groups: EngineGroup[] = [];

  if (request.cardsAlong === 'column') {
    // 看板：每条车道是一列，标题在上，卡片竖排
    const laneWidth = (area.width - (laneCount - 1) * gap) / laneCount;
    const cardWidth = Math.max(60, laneWidth - LANE_PAD * 2);
    // 卡片高度封顶：看板里卡片是任务条，不是填满整列的色块
    const cardHeight = clamp(
      (area.height - HEADER_H - LANE_PAD * 2 - (maxItems - 1) * cardGap) / maxItems,
      40,
      request.maxCardHeight ?? 96,
    );
    // 列高贴合内容：看板列不是无限容器，空列不占地方
    const laneHeight = Math.min(
      area.height,
      HEADER_H + maxItems * cardHeight + (maxItems - 1) * cardGap + LANE_PAD,
    );

    lanes.forEach((lane, laneIndex) => {
      const laneX = area.x + laneIndex * (laneWidth + gap);
      groups.push({
        id: lane.id,
        label: lane.label,
        box: { x: laneX, y: area.y, width: laneWidth, height: laneHeight },
        labelPoint: { x: laneX + LANE_PAD, y: area.y + HEADER_H * 0.62 },
        headerHeight: HEADER_H,
        childIds: lane.items.map((item) => item.id),
      });
      lane.items.forEach((item, index) => {
        nodes.push({
          id: item.id,
          groupId: lane.id,
          box: {
            x: laneX + LANE_PAD,
            y: area.y + HEADER_H + index * (cardHeight + cardGap),
            width: cardWidth,
            height: cardHeight,
          },
        });
      });
    });
  } else {
    // 泳道：每条车道是一行，标题在左，卡片横排
    const laneHeight = (area.height - (laneCount - 1) * gap) / laneCount;
    const labelWidth = request.laneLabelWidth ?? LABEL_W;
    const available = area.width - labelWidth - LANE_PAD * 2;
    const cardWidth = clamp(
      (available - (maxItems - 1) * cardGap) / maxItems,
      80,
      request.maxCardWidth ?? 240,
    );
    const cardHeight = Math.max(
      36,
      Math.min(laneHeight - LANE_PAD * 2, request.maxCardHeight ?? 130),
    );
    // 余量摊进卡片间隙，步骤铺满整条泳道
    const step =
      maxItems > 1
        ? cardWidth + cardGap + Math.max(0, available - cardWidth * maxItems - cardGap * (maxItems - 1)) / (maxItems - 1)
        : cardWidth;

    lanes.forEach((lane, laneIndex) => {
      const laneY = area.y + laneIndex * (laneHeight + gap);
      groups.push({
        id: lane.id,
        label: lane.label,
        box: { x: area.x, y: laneY, width: area.width, height: laneHeight },
        labelPoint: { x: area.x + labelWidth * 0.5, y: laneY + laneHeight / 2 },
        headerHeight: labelWidth,
        childIds: lane.items.map((item) => item.id),
      });
      lane.items.forEach((item, index) => {
        nodes.push({
          id: item.id,
          groupId: lane.id,
          box: {
            x: area.x + labelWidth + index * step,
            y: laneY + (laneHeight - cardHeight) / 2,
            width: cardWidth,
            height: cardHeight,
          },
        });
      });
    });
  }

  return {
    nodes,
    edges: [],
    groups,
    width: area.width,
    height: area.height,
  };
}
