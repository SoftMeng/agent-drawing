import type { EngineEdge, EngineLayout, EngineNode } from './types.js';

export interface SequenceParticipantSpec {
  id: string;
  label: string;
}

export interface SequenceMessageSpec {
  id: string;
  from: string;
  to: string;
  label?: string;
  /** 虚线：返回消息 */
  dashed?: boolean;
}

export interface SequenceRequest {
  participants: SequenceParticipantSpec[];
  messages: SequenceMessageSpec[];
  area: { x: number; y: number; width: number; height: number };
}

/** 参与者标题条高度。 */
const HEAD_H = 46;
/** 标题条与首条消息之间的留白。 */
const TOP_GAP = 34;
/** 消息之间的最小间距。 */
const MIN_MSG_GAP = 40;
/** 生命线底部的留白。 */
const BOTTOM_GAP = 20;

/**
 * 时序图：参与者在顶部排开，生命线竖直向下，消息自上而下依次发出。
 * 生命线以自环边的形式给出，绘图层只需区分「自环 = 生命线」。
 */
export function layoutSequence(request: SequenceRequest): EngineLayout {
  const { area, participants, messages } = request;
  const count = Math.max(1, participants.length);
  const headWidth = Math.min(160, Math.max(96, area.width / count - 24));
  // 参与者标题条整体内缩，首尾两条不出内容区
  const step = count > 1 ? (area.width - headWidth) / (count - 1) : 0;
  const xOf = new Map(
    participants.map((node, index) => [node.id, area.x + headWidth / 2 + index * step]),
  );
  const nodes: EngineNode[] = participants.map((node, index) => ({
    id: node.id,
    box: {
      x: area.x + headWidth / 2 + index * step - headWidth / 2,
      y: area.y,
      width: headWidth,
      height: HEAD_H,
    },
  }));

  const usable = area.height - HEAD_H - TOP_GAP - BOTTOM_GAP;
  const msgGap = messages.length > 0 ? Math.max(MIN_MSG_GAP, usable / messages.length) : MIN_MSG_GAP;

  const lifelines: EngineEdge[] = participants.map((node) => ({
      id: `life-${node.id}`,
      from: node.id,
      to: node.id,
    points: [
      { x: xOf.get(node.id)!, y: area.y + HEAD_H },
      { x: xOf.get(node.id)!, y: area.y + area.height - BOTTOM_GAP },
    ],
  }));

  const messageEdges = messages.map((message, index): EngineEdge | null => {
    const x1 = xOf.get(message.from);
    const x2 = xOf.get(message.to);
    if (x1 === undefined || x2 === undefined) return null;
    const y = area.y + HEAD_H + TOP_GAP + index * msgGap;
    return {
      id: message.id,
      from: message.from,
      to: message.to,
      points: [
        { x: x1, y },
        { x: x2, y },
      ],
      label: message.label,
      labelPoint: { x: (x1 + x2) / 2, y: y - 8 },
    };
  });

  const edges: EngineEdge[] = [...lifelines, ...messageEdges.filter((edge) => edge !== null)];

  return {
    nodes,
    edges,
    groups: [],
    width: area.width,
    height: area.height,
  };
}
