import type { FontPair, Theme } from '../types.js';
import type { Rect } from '../util/geometry.js';
import type { EngineEdge, EngineLayout } from '../layout/engines/types.js';
import type { ArrowMarker } from '../primitives/connector.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderCard } from '../primitives/card.js';
import { DIAGRAM } from '../theme/diagram.js';

/**
 * 树系图表的共用件：分支编号、连接线、卡片。
 * 横向树 / 思维导图 / 树状图共用同一套视觉语言，只是几何不同。
 */

/** 分支编号：以 rootIds 为分支根，其余节点沿父链回溯到最近的分支根。 */
export function branchIndex(layout: EngineLayout, rootIds: string[]): Map<string, number> {
  const parentOf = new Map(layout.edges.map((edge) => [edge.to, edge.from]));
  const index = new Map(rootIds.map((id, i) => [id, i]));
  const result = new Map<string, number>();

  for (const node of layout.nodes) {
    let current = node.id;
    let guard = 0;
    while (!index.has(current) && parentOf.has(current) && guard < 64) {
      current = parentOf.get(current)!;
      guard += 1;
    }
    result.set(node.id, index.get(current) ?? 0);
  }
  return result;
}

/** 根节点：没有父边的那个。 */
export function rootOf(layout: EngineLayout): string | undefined {
  const hasParent = new Set(layout.edges.map((edge) => edge.to));
  return layout.nodes.find((node) => !hasParent.has(node.id))?.id;
}

/** 根的直属子节点：分支的起点。 */
export function childrenOf(layout: EngineLayout, rootId: string | undefined): string[] {
  if (!rootId) return [];
  return layout.edges.filter((edge) => edge.from === rootId).map((edge) => edge.to);
}

export interface LinkStyle {
  color: string;
  strokeWidth: number;
  handDrawn: boolean;
  seed: number;
  marker?: ArrowMarker;
  /** 直角折线：树状结构用 */
  sharp?: boolean;
  opacity?: number;
}

/** 连接线层：树的边一律先画，卡片后画压住端点。 */
export function renderTreeLinks(edges: EngineEdge[], style: LinkStyle): string {
  return edges
    .filter((edge) => edge.points.length >= 2)
    .map((edge, index) =>
      renderPolyline(edge.points, {
        color: style.color,
        strokeWidth: style.strokeWidth,
        handDrawn: style.handDrawn,
        seed: style.seed + index,
        marker: style.marker,
        sharp: style.sharp,
        opacity: style.opacity ?? 0.85,
      }),
    )
    .join('');
}

export interface TreeCard {
  id: string;
  label: string;
  description?: string;
  box: Rect;
  /** 分支色 */
  color: string;
  /** 单卡覆盖：底色 / 描边 / 文字 */
  fill?: string;
  stroke?: string;
  ink?: string;
}

export interface TreeCardStyle {
  font: FontPair;
  fontSize: number;
  theme: Theme;
  handDrawn: boolean;
  seed: number;
  fill?: string;
  stroke?: string;
  ink?: string;
  /** 左侧色条 */
  accent?: boolean;
  shape?: 'rect' | 'pill';
  radius?: number;
}

/** 卡片层：白底浅描边，左侧色条标出分支。 */
export function renderTreeCards(cards: TreeCard[], style: TreeCardStyle): string {
  return cards
    .map((card, index) =>
      renderCard({
        x: card.box.x,
        y: card.box.y,
        width: card.box.width,
        height: card.box.height,
        label: card.label,
        description: card.description,
        font: style.font,
        fontSize: style.fontSize,
        fill: card.fill ?? style.fill ?? DIAGRAM.cardFill,
        stroke: card.stroke ?? style.stroke ?? DIAGRAM.cardStroke,
        ink: card.ink ?? style.ink ?? DIAGRAM.cardInk,
        accent: style.accent === false ? undefined : card.color,
        shape: style.shape,
        radius: style.radius ?? (style.shape === 'pill' ? 999 : 8),
        handDrawn: style.handDrawn,
        seed: style.seed + index,
      }),
    )
    .join('');
}
