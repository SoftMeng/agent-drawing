import type { FontPair } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 健康与生命族共用件：状态判定、区间条、指标磁贴、分段条。
 * 检验参考区间、生命体征、心率区间都靠「值落在正常带的哪一段」表达异常。
 */

export type VitalStatus = 'low' | 'normal' | 'high';

/** 值相对正常区间的高低。 */
export function statusOf(value: number, low: number, high: number): VitalStatus {
  if (value < low) return 'low';
  if (value > high) return 'high';
  return 'normal';
}

export interface RangeBarSpec {
  box: Rect;
  /** 量程两端 */
  min: number;
  max: number;
  /** 正常区间 */
  low: number;
  high: number;
  /** 当前值 */
  value: number;
  /** 正常带色 */
  band: string;
  /** 当前值标记色 */
  marker: string;
  /** 轨道色 */
  track: string;
  seed: number;
  handDrawn: boolean;
}

/** 区间条：轨道 + 正常区间带 + 当前值标记。 */
export function renderRangeBar(spec: RangeBarSpec): string {
  const { box } = spec;
  const span = spec.max - spec.min || 1;
  const at = (value: number) =>
    box.x + box.width * Math.max(0, Math.min(1, (value - spec.min) / span));
  const bandX = at(spec.low);
  const bandWidth = Math.max(2, at(spec.high) - bandX);
  const markerX = at(spec.value);

  return [
    renderSurface({
      path: shapePath('rect', box.width, box.height, spec.seed, spec.handDrawn, box.height / 2),
      x: box.x,
      y: box.y,
      fill: spec.track,
    }),
    renderSurface({
      path: shapePath('rect', bandWidth, box.height, spec.seed + 1, spec.handDrawn, box.height / 2),
      x: bandX,
      y: box.y,
      fill: spec.band,
    }),
    renderSurface({
      path: shapePath('rect', 3, box.height + 8, spec.seed + 2, spec.handDrawn, 1.5),
      x: markerX - 1.5,
      y: box.y - 4,
      fill: spec.marker,
    }),
  ].join('');
}

export interface VitalTileSpec {
  box: Rect;
  /** 指标名 */
  label: string;
  /** 大数值（含单位） */
  value: string;
  status: VitalStatus;
  statusText: string;
  /** 状态色：正常用中性色，异常用告警色 */
  statusColor: string;
  /** 参考区间条 */
  range?: { min: number; max: number; low: number; high: number; value: number };
  /** 正常区间底色 */
  band?: string;
  /** 区间文字，如「3.9 ~ 6.1 mmol/L」 */
  rangeText?: string;
  font: FontPair;
  seed: number;
  handDrawn: boolean;
}

/** 指标磁贴：指标名 + 大数值 + 状态 + 参考区间条。 */
export function renderVitalTile(spec: VitalTileSpec): string {
  const { box } = spec;
  const padding = SPACE.lg;
  const valueH = FONT.nodeLabelLarge * 1.5;
  const rangeH = spec.range ? 20 : 0;
  const textH = spec.rangeText ? 18 : 0;
  // 内容块整体居中：格子再高也不头重脚轻
  const contentH = FONT.archItem * 1.2 + valueH + rangeH + textH;
  const top = box.y + Math.max(padding, (box.height - contentH) / 2);

  const parts: string[] = [
    renderSurface({
      path: shapePath('rect', box.width, box.height, spec.seed, spec.handDrawn, 14),
      x: box.x,
      y: box.y,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
    }),
    renderTextBlock({
      lines: [truncateText(spec.label, box.width - padding * 2, FONT.archItem)],
      x: box.x + padding,
      y: top + FONT.archItem * 0.9,
      fontSize: FONT.archItem,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
    renderTextBlock({
      lines: [spec.statusText],
      x: box.x + box.width - padding,
      y: top + FONT.archItemMin * 0.9,
      fontSize: FONT.archItemMin,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: spec.statusColor,
      anchor: 'end',
      weight: 600,
    }),
    renderTextBlock({
      lines: [spec.value],
      x: box.x + padding,
      y: top + FONT.archItem * 1.2 + valueH * 0.72,
      fontSize: FONT.nodeLabelLarge,
      fontFamily: spec.font.latin,
      fontFamilyCjk: spec.font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 700,
    }),
  ];

  if (spec.range) {
    parts.push(
      renderRangeBar({
        box: {
          x: box.x + padding,
          y: top + FONT.archItem * 1.2 + valueH,
          width: box.width - padding * 2,
          height: 8,
        },
        min: spec.range.min,
        max: spec.range.max,
        low: spec.range.low,
        high: spec.range.high,
        value: spec.range.value,
        band: spec.band ?? DIAGRAM.emptyCell,
        marker: spec.statusColor,
        track: DIAGRAM.emptyCell,
        seed: spec.seed + 3,
        handDrawn: spec.handDrawn,
      }),
    );
  }
  if (spec.rangeText) {
    parts.push(
      renderTextBlock({
        lines: [spec.rangeText],
        x: box.x + padding,
        y: top + FONT.archItem * 1.2 + valueH + rangeH + 14,
        fontSize: FONT.archItemMin,
        fontFamily: spec.font.latin,
        fontFamilyCjk: spec.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  }
  return parts.join('');
}

export interface Segment {
  label: string;
  value: number;
  color: string;
}

/** 比例条：整条轨道 + 按占比填充的部分。 */
export function renderProportionBar(
  box: Rect,
  ratio: number,
  color: string,
  options: { track: string; seed: number; handDrawn: boolean },
): string {
  const width = Math.max(2, box.width * Math.max(0, Math.min(1, ratio)));
  return [
    renderSurface({
      path: shapePath('rect', box.width, box.height, options.seed, options.handDrawn, box.height / 2),
      x: box.x,
      y: box.y,
      fill: options.track,
    }),
    renderSurface({
      path: shapePath('rect', width, box.height, options.seed + 1, options.handDrawn, box.height / 2),
      x: box.x,
      y: box.y,
      fill: color,
    }),
  ].join('');
}

/** 分段条：按比例横向排布的连续色段，睡眠分期与用药时段共用。 */
export function renderSegmentBar(
  box: Rect,
  segments: Segment[],
  options: {
    seed: number;
    handDrawn: boolean;
    gap?: number;
    /** 给定时，宽段内直接写名称与数值 */
    font?: FontPair;
    /** 段内文字色 */
    textColor?: string;
    /** 按底色取可读文字色：调用方传 ctx.ink */
    ink?: (fill: string) => string;
    /** 段内文字的数值单位后缀 */
    unit?: string;
  },
): string {
  const total = segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0);
  if (total <= 0) return '';
  const gap = options.gap ?? 3;
  const usable = box.width - gap * (segments.length - 1);
  let cursor = box.x;

  return segments
    .filter((segment) => segment.value > 0)
    .map((segment, index) => {
      const width = (usable * segment.value) / total;
      const parts = [
        renderSurface({
          path: shapePath('rect', width, box.height, options.seed + index, options.handDrawn, 4),
          x: cursor,
          y: box.y,
          fill: segment.color,
        }),
      ];
      if (options.font && width >= 84) {
        parts.push(
          renderTextBlock({
            lines: [`${segment.label} ${Math.round(segment.value)}${options.unit ?? ''}`],
            x: cursor + width / 2,
            y: box.y + box.height / 2 + FONT.archItemMin * 0.35,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: options.ink?.(segment.color) ?? options.textColor ?? DIAGRAM.markInk,
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
      cursor += width + gap;
      return parts.join('');
    })
    .join('');
}
