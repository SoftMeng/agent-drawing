import type { DiagramItem, FontPair, Theme } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderCard } from '../primitives/card.js';
import { renderTextBlock } from '../text/render.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 看板 / 泳道的共用件：按 group 归车道、卡片、车道标题。
 */

export interface BoardLane {
  id: string;
  label: string;
  items: DiagramItem[];
}

/** 按 group 归成车道，保留首次出现的顺序。 */
export function lanesFromItems(items: DiagramItem[], fallback = '未分类'): BoardLane[] {
  const order: string[] = [];
  const buckets = new Map<string, DiagramItem[]>();
  for (const item of items) {
    const key = item.group?.trim() || fallback;
    if (!buckets.has(key)) {
      buckets.set(key, []);
      order.push(key);
    }
    buckets.get(key)!.push(item);
  }
  return order.map((key) => ({ id: key, label: key, items: buckets.get(key)! }));
}

export interface BoardCardStyle {
  font: FontPair;
  fontSize: number;
  theme: Theme;
  handDrawn: boolean;
  seed: number;
}

/** 卡片：白底浅描边，左侧色条标出所属车道。 */
export function renderBoardCards(
  cards: { id: string; label: string; description?: string; box: Rect; color: string }[],
  style: BoardCardStyle,
): string {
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
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: card.color,
        handDrawn: style.handDrawn,
        seed: style.seed + index,
        padding: 10,
        radius: 8,
      }),
    )
    .join('');
}

/** 车道标题：左上对齐，末尾带条目数。 */
export function renderLaneTitle(
  label: string,
  count: number,
  options: {
    x: number;
    y: number;
    anchor?: 'start' | 'middle';
    color: string;
    font: FontPair;
    fontSize?: number;
  },
): string {
  const fontSize = options.fontSize ?? FONT.archGroup;
  return renderTextBlock({
    lines: [`${label} · ${count}`],
    x: options.x,
    y: options.y,
    fontSize,
    fontFamily: options.font.latin,
    fontFamilyCjk: options.font.cjk,
    fill: options.color,
    anchor: options.anchor ?? 'start',
    weight: 700,
  });
}
