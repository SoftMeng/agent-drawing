import type { DiagramItem, FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderCard } from '../primitives/card.js';
import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { metricsFor } from '../text/metrics.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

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
  handDrawn: boolean;
  seed: number;
  /** 副文颜色：中性变体传 cardDescInk，缺省沿用主文色 */
  descInk?: string;
  /** 文字块纵向对齐：缺省居中 */
  align?: 'top' | 'center';
  /** 主文字重：缺省 500 */
  labelWeight?: number;
}

/** 卡片内边距：列头文字与卡片文字共用这一条对齐基准。 */
const CARD_PAD = 10;

/** 看板卡体量：标题一行 + 副文一行的紧凑任务条。 */
export const BOARD_CARD_HEIGHT = 56;

/** 卡片：白底浅描边；给了 color 才画左侧色条（标出卡片所属车道）。 */
export function renderBoardCards(
  cards: { id: string; label: string; description?: string; box: Rect; color?: string }[],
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
        descInk: style.descInk,
        accent: card.color,
        align: style.align,
        labelWeight: style.labelWeight,
        handDrawn: style.handDrawn,
        seed: style.seed + index,
        padding: CARD_PAD,
        radius: 8,
      }),
    )
    .join('');
}

/** 车道：一块浅底同色描边的面板，顶部标题带用同色系中调 + 白字。 */
export interface LaneGroup {
  id: string;
  label?: string;
  box: Rect;
  labelPoint?: { x: number; y: number };
  headerHeight?: number;
  childIds: string[];
}

export interface LaneStyle {
  font: FontPair;
  handDrawn: boolean;
  seed: number;
  /** 车道色相：tint 变体染面板与标题带，neutral 变体只标列头色点 */
  color: string;
  /** 车道走向：row = 横向泳道（标题带在左），column = 看板列（标题带在上） */
  orientation: 'row' | 'column';
  /** 视觉语言：tint = 流程族彩色（缺省），neutral = 信息图中性 */
  variant?: 'tint' | 'neutral';
}

/** 车道：中性面板 + 色点 + 中性标题 + 计数徽标（信息图语言）。 */
function renderNeutralHeader(
  group: LaneGroup,
  style: LaneStyle,
  header: number,
): string[] {
  const family = familyOf(style.color);
  const fontSize = FONT.archGroup;
  const dotR = 3;
  const cy = group.box.y + header / 2;
  // 列名与卡片文字同左缘，色点挂在它前面的留白里
  const titleX = group.labelPoint!.x + CARD_PAD;
  const countSize = FONT.archItemMin;
  const pillH = 18;
  const pillW = metricsFor(style.font.id).width(String(group.childIds.length), countSize) + SPACE.sm * 1.5;
  // 计数与卡片右缘对齐
  const pillX = group.box.x + group.box.width - SPACE.md - pillW;
  const maxTitleW = pillX - SPACE.sm - titleX;

  return [
    renderDot({ cx: group.labelPoint!.x + dotR, cy, r: dotR, fill: family.accent }),
    renderLaneTitle(truncateText(group.label!, maxTitleW, fontSize), undefined, {
      x: titleX,
      y: cy + fontSize * 0.35,
      color: DIAGRAM.groupInk,
      font: style.font,
      weight: 600,
    }),
    renderPanel({
      x: pillX,
      y: cy - pillH / 2,
      width: pillW,
      height: pillH,
      radius: pillH / 2,
      fill: DIAGRAM.emptyCell,
    }),
    renderTextBlock({
      lines: [String(group.childIds.length)],
      x: pillX + pillW / 2,
      y: cy + countSize * 0.35,
      fontSize: countSize,
      fontFamily: style.font.latin,
      fontFamilyCjk: style.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'middle',
      weight: 600,
    }),
  ];
}

/** 车道：tint = 面板浅底 + 标题带白字（流程族）；neutral = 中性面板 + 色点列头（信息图）。手绘主题没有色块标题，只留浮层标题。 */
export function renderLane(group: LaneGroup, style: LaneStyle): string {
  const neutral = style.variant === 'neutral';
  const family = familyOf(style.color);
  const parts = [
    renderPanel({
      x: group.box.x,
      y: group.box.y,
      width: group.box.width,
      height: group.box.height,
      radius: RADIUS.panel,
      fill: neutral ? DIAGRAM.groupFill : family.fill,
      stroke: neutral ? DIAGRAM.groupStroke : family.stroke,
      strokeWidth: 1,
      handDrawn: style.handDrawn,
      seed: style.seed + group.id.length,
    }),
  ];
  if (!group.label || !group.labelPoint) return parts.join('');

  const count = group.childIds.length;
  if (style.handDrawn) {
    parts.push(
      renderLaneTitle(group.label, count, {
        x: group.labelPoint.x,
        y: group.labelPoint.y,
        color: DIAGRAM.groupInk,
        font: style.font,
      }),
    );
    return parts.join('');
  }

  const header = group.headerHeight ?? FONT.archGroup * 2;
  if (neutral) {
    parts.push(...renderNeutralHeader(group, style, header));
    return parts.join('');
  }

  const inset = 1;
  const isRow = style.orientation === 'row';
  parts.push(
    renderPanel({
      x: group.box.x + inset,
      y: group.box.y + inset,
      width: isRow ? header - inset : group.box.width - inset * 2,
      height: isRow ? group.box.height - inset * 2 : header - inset,
      radius: isRow
        ? { tl: RADIUS.panel - inset, tr: 0, br: 0, bl: RADIUS.panel - inset }
        : { tl: RADIUS.panel - inset, tr: RADIUS.panel - inset, br: 0, bl: 0 },
      fill: family.accent,
    }),
    renderLaneTitle(group.label, count, {
      x: group.labelPoint.x,
      y: (isRow ? group.box.y + group.box.height / 2 : group.box.y + header / 2) + FONT.archGroup * 0.35,
      anchor: isRow ? 'middle' : 'start',
      color: DIAGRAM.markInk,
      font: style.font,
    }),
  );
  return parts.join('');
}

/** 车道标题：左上对齐，计数缺省时只写字面。 */
export function renderLaneTitle(
  label: string,
  count: number | undefined,
  options: {
    x: number;
    y: number;
    anchor?: 'start' | 'middle';
    color: string;
    font: FontPair;
    fontSize?: number;
    weight?: number;
  },
): string {
  const fontSize = options.fontSize ?? FONT.archGroup;
  return renderTextBlock({
    lines: [count === undefined ? label : `${label} · ${count}`],
    x: options.x,
    y: options.y,
    fontSize,
    fontFamily: options.font.latin,
    fontFamilyCjk: options.font.cjk,
    fill: options.color,
    anchor: options.anchor ?? 'start',
    weight: options.weight ?? 700,
  });
}
