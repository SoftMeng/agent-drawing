import type { Rect } from './types.js';
import { clamp } from '../../design/tokens.js';

export interface Spacing {
  /** 同层节点间距（点） */
  nodesep: number;
  /** 层间距（点） */
  ranksep: number;
}

export interface NodeSize {
  width: number;
  height: number;
  /** 收缩下限：文字的实际占位，低于它文字就装不下了 */
  minWidth?: number;
  minHeight?: number;
}

export const MIN_NODESEP = 16;
export const MAX_NODESEP = 120;
export const MIN_RANKSEP = 40;
export const MAX_RANKSEP = 280;
/** 单轮最多放大 1.5 倍，避免节点被吹散。 */
const MAX_STEP = 1.5;
const MIN_STEP = 0.75;
/** 节点尺寸单轮最多收缩到 0.6 倍。 */
const MIN_SIZE_SCALE = 0.6;

export type FitAction =
  | { kind: 'spacing'; spacing: Spacing }
  | { kind: 'size'; sizes: NodeSize[] }
  | { kind: 'done' };

function axes(rankdir: 'LR' | 'TB') {
  const horizontal = rankdir === 'LR';
  return {
    rankSize: (measured: { width: number; height: number }) => (horizontal ? measured.width : measured.height),
    crossSize: (measured: { width: number; height: number }) => (horizontal ? measured.height : measured.width),
    rankRoom: (area: Rect) => (horizontal ? area.width : area.height),
    crossRoom: (area: Rect) => (horizontal ? area.height : area.width),
  };
}

/**
 * 按目标区域反推下一轮间距。
 * 引擎出的图偏小就放大间距撑开，偏大就收紧 —— 只用比例，不改节点尺寸。
 */
export function nextSpacing(
  current: Spacing,
  measured: { width: number; height: number },
  area: Rect,
  rankdir: 'LR' | 'TB',
): Spacing {
  const axis = axes(rankdir);
  const rankScale = clamp(axis.rankRoom(area) / Math.max(axis.rankSize(measured), 1), MIN_STEP, MAX_STEP);
  const crossScale = clamp(axis.crossRoom(area) / Math.max(axis.crossSize(measured), 1), MIN_STEP, MAX_STEP);

  return {
    nodesep: clamp(current.nodesep * crossScale, MIN_NODESEP, MAX_NODESEP),
    ranksep: clamp(current.ranksep * rankScale, MIN_RANKSEP, MAX_RANKSEP),
  };
}

/** 空间不足时按轴收缩节点，收到文字占位为止。 */
export function shrinkNodes(sizes: NodeSize[], widthScale: number, heightScale: number): NodeSize[] {
  return sizes.map((size) => ({
    ...size,
    width: Math.max(size.minWidth ?? size.width * MIN_SIZE_SCALE, size.width * widthScale),
    height: Math.max(size.minHeight ?? size.height * MIN_SIZE_SCALE, size.height * heightScale),
  }));
}

/**
 * 布局微调的一步：先调间距，间距到极限仍放不下才收缩节点。
 */
export function nextFit(options: {
  spacing: Spacing;
  sizes: NodeSize[];
  measured: { width: number; height: number };
  area: Rect;
  rankdir: 'LR' | 'TB';
}): FitAction {
  const { spacing, sizes, measured, area, rankdir } = options;
  const axis = axes(rankdir);

  const rankOverflow = axis.rankSize(measured) > axis.rankRoom(area);
  const crossOverflow = axis.crossSize(measured) > axis.crossRoom(area);

  if (rankOverflow || crossOverflow) {
    const tightened = nextSpacing(spacing, measured, area, rankdir);
    if (tightened.nodesep !== spacing.nodesep || tightened.ranksep !== spacing.ranksep) {
      return { kind: 'spacing', spacing: tightened };
    }
    const widthScale = rankOverflow
      ? clamp(axis.rankRoom(area) / Math.max(axis.rankSize(measured), 1), MIN_SIZE_SCALE, 1)
      : 1;
    const heightScale = crossOverflow
      ? clamp(axis.crossRoom(area) / Math.max(axis.crossSize(measured), 1), MIN_SIZE_SCALE, 1)
      : 1;
    const shrunk = shrinkNodes(sizes, widthScale, heightScale);
    const unchanged = shrunk.every((size, index) => size.width === sizes[index]?.width);
    return unchanged ? { kind: 'done' } : { kind: 'size', sizes: shrunk };
  }

  const grown = nextSpacing(spacing, measured, area, rankdir);
  if (grown.nodesep === spacing.nodesep && grown.ranksep === spacing.ranksep) {
    return { kind: 'done' };
  }
  return { kind: 'spacing', spacing: grown };
}
