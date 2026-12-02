import type { FontPair, Theme } from '../types.js';
import type { Rect } from '../util/geometry.js';
import { renderBand } from '../primitives/band.js';
import { renderSurface } from '../primitives/surface.js';
import { shapePath } from '../shape/paths.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine, renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { INK } from '../theme/ink.js';
import { FONT, RADIUS, SHADOW, SPACE, radiusFor } from '../design/tokens.js';

/**
 * 卡片族的共用件：统计磁贴、勾叉标记、头像、磁贴网格。
 * 指标 / 清单 / 对比 / 名册 / 语录都从这里取卡片骨架。
 */

export interface TileSpec {
  box: Rect;
  label: string;
  /** 主数值：已格式化 */
  value?: string;
  /** 数值后缀：单位、货币符号 */
  unit?: string;
  /** 底部注解 */
  note?: string;
  accent: string;
  theme: Theme;
  font: FontPair;
  handDrawn: boolean;
  seed: number;
}

/** 统计磁贴：顶部色条、大数值、标签、注解。 */
export function renderTile(spec: TileSpec): string {
  const { box, label, value, unit, note, accent, theme, font } = spec;
  const padding = SPACE.lg;
  const radius = radiusFor(box.width, box.height, 'card');
  const parts: string[] = [
    renderSurface({
      path: shapePath('rect', box.width, box.height, spec.seed, spec.handDrawn, radius),
      x: box.x,
      y: box.y,
      fill: DIAGRAM.cardFill,
      stroke: DIAGRAM.cardStroke,
      strokeWidth: 1.2,
      shadow: spec.handDrawn ? undefined : SHADOW,
    }),
    renderBand({
      x: box.x,
      y: box.y,
      width: box.width,
      height: 5,
      fill: familyOf(accent).accent,
      topRadius: radius,
    }),
  ];

  const noteHeight = note ? FONT.archItem * 1.4 : 0;
  const labelHeight = FONT.archGroup * 1.3;
  const valueBand = box.height - padding - labelHeight - noteHeight;

  if (value) {
    parts.push(
      renderTextBlock({
        lines: [unit ? `${value} ${unit}` : value],
        x: box.x + padding,
        y: box.y + padding + valueBand * 0.62,
        fontSize: FONT.nodeLabelLarge,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
      }),
    );
  }

  parts.push(
    renderTextBlock({
      lines: [truncateText(label, box.width - padding * 2, FONT.archGroup)],
      x: box.x + padding,
      y: box.y + padding + valueBand + FONT.archGroup * 0.9,
      fontSize: FONT.archGroup,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 600,
    }),
  );

  if (note) {
    parts.push(
      renderTextBlock({
        lines: [truncateText(note, box.width - padding * 2, FONT.archItem)],
        x: box.x + padding,
        y: box.y + box.height - padding * 0.6,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        opacity: 0.78,
      }),
    );
  }

  return parts.join('');
}

/** 支持度标记：支持 / 部分 / 不支持。 */
export type TickState = 'yes' | 'part' | 'no';

/** 表格单元格的语义：支持 / 部分 / 不支持 / 未标注。 */
export function parseTick(value: string): TickState | null {
  const text = value.trim().toLowerCase();
  if (!text) return null;
  if (['✓', '√', '✔', 'y', 'yes', 'true', '支持', '有', '是', '1', '✓✓'].includes(text)) return 'yes';
  if (['✗', '×', 'x', '✘', 'n', 'no', 'false', '不支持', '无', '否', '0'].includes(text)) return 'no';
  if (['-', '—', '○', '部分', 'partial', '有限'].includes(text)) return 'part';
  return null;
}

/** 勾叉标记：用线条画，不依赖字体的符号字形。 */
export function renderTick(state: TickState, cx: number, cy: number, size: number, color: string): string {
  const half = size / 2;
  if (state === 'yes') {
    return renderPolyline(
      [
        { x: cx - half * 0.75, y: cy + half * 0.05 },
        { x: cx - half * 0.2, y: cy + half * 0.6 },
        { x: cx + half * 0.8, y: cy - half * 0.6 },
      ],
      { color, strokeWidth: 2.4, handDrawn: false, seed: 0 },
    );
  }
  if (state === 'part') {
    return renderLine({
      x1: cx - half * 0.7,
      y1: cy,
      x2: cx + half * 0.7,
      y2: cy,
      color,
      strokeWidth: 2.4,
    });
  }
  return (
    renderLine({ x1: cx - half * 0.6, y1: cy - half * 0.6, x2: cx + half * 0.6, y2: cy + half * 0.6, color, strokeWidth: 2 }) +
    renderLine({ x1: cx - half * 0.6, y1: cy + half * 0.6, x2: cx + half * 0.6, y2: cy - half * 0.6, color, strokeWidth: 2 })
  );
}

/** 从姓名取头像缩写：中文取后两字，西文取首字母。 */
export function initialsOf(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '·';
  if (/[一-龥]/.test(trimmed)) return trimmed.slice(-2);
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return words.map((word) => word[0]!).join('').toUpperCase();
}

/** 头像：色底圆 + 缩写文字。 */
export function renderAvatar(
  cx: number,
  cy: number,
  radius: number,
  name: string,
  color: string,
  font: FontPair,
): string {
  const family = familyOf(color);
  return (
    renderDot({ cx, cy, r: radius, fill: color, opacity: 0.16 }) +
    renderDot({ cx, cy, r: radius, fill: 'none', stroke: family.stroke, strokeWidth: 1.6 }) +
    renderTextBlock({
      lines: [initialsOf(name)],
      x: cx,
      y: cy + FONT.archItem * 0.35,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: INK,
      anchor: 'middle',
      weight: 700,
    })
  );
}

export interface TileGrid {
  columns: number;
  rows: number;
  cellWidth: number;
  cellHeight: number;
}

/** 磁贴网格：按磁贴最小宽高解出列数，行列均分内容区。 */
export function tileGrid(area: Rect, count: number, minWidth: number, minHeight: number): TileGrid {
  const columns = Math.max(1, Math.min(count, Math.floor((area.width + SPACE.md) / (minWidth + SPACE.md))));
  const rows = Math.max(1, Math.ceil(count / columns));
  return {
    columns,
    rows,
    cellWidth: (area.width - SPACE.md * (columns - 1)) / columns,
    cellHeight: (area.height - SPACE.md * (rows - 1)) / rows,
  };
}
