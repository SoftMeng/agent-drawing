import type { Rect } from '../util/geometry.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { shade, tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 伪三维与等距族共用件：等距投影与立方柱。
 * 投影角固定（30° 等距），柱体三面由同一基色派生深浅，光源恒在左上。
 */

const ISO_COS = Math.cos(Math.PI / 6);
const ISO_SIN = Math.sin(Math.PI / 6);

/** 等距投影：x 向右下、y 向左下、z 垂直向上，返回屏幕坐标。 */
export function isoPoint(x: number, y: number, z = 0): { x: number; y: number } {
  return { x: (x - y) * ISO_COS, y: (x + y) * ISO_SIN - z };
}

export interface IsoColumnSpec {
  /** 底面菱形中心的屏幕坐标 */
  cx: number;
  cy: number;
  /** 底面投影宽度（像素） */
  size: number;
  /** 柱高（屏幕像素） */
  height: number;
  /** 基色：饱和端 */
  color: string;
}

/** 等距柱：顶面 / 左面 / 右面三片，基色派生深浅。 */
export function renderIsoColumn(spec: IsoColumnSpec): string {
  const { cx, cy, size, height, color } = spec;
  // 正方形边长 s 的投影宽为 1.73s，这里 size 指投影宽
  const half = size / (4 * ISO_COS);
  const corners = [isoPoint(-half, -half), isoPoint(half, -half), isoPoint(half, half), isoPoint(-half, half)];
  const ground = corners.map((point) => ({ x: cx + point.x, y: cy + point.y }));
  const top = ground.map((point) => ({ x: point.x, y: point.y - height }));
  // 屏幕左右半面：左下两点与右上两点
  const left = [top[3]!, top[2]!, ground[2]!, ground[3]!];
  const right = [top[1]!, top[2]!, ground[2]!, ground[1]!];

  return [
    renderPolygon({ points: left, fill: shade(color, 0.22) }),
    renderPolygon({ points: right, fill: color }),
    renderPolygon({ points: top, fill: tint(color, 0.42) }),
  ].join('');
}

/** 等距瓦片：只有顶面的扁平菱形，用于地面与分层台面；yScale 压扁纵向以贴合层高。 */
export function renderIsoTile(
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke?: string,
  yScale = 1,
): string {
  const half = size / (4 * ISO_COS);
  const ground = [isoPoint(-half, -half), isoPoint(half, -half), isoPoint(half, half), isoPoint(-half, half)];
  return renderPolygon({
    points: ground.map((point) => ({ x: cx + point.x, y: cy + point.y * yScale })),
    fill,
    stroke,
    strokeWidth: stroke ? 1 : undefined,
  });
}

export interface IsoLabelSpec {
  x: number;
  y: number;
  text: string;
  font: { latin: string; cjk: string };
  anchor?: 'start' | 'middle' | 'end';
}

/** 等距图标签：统一字号与中性深字。 */
export function renderIsoLabel(spec: IsoLabelSpec): string {
  return renderTextBlock({
    lines: [spec.text],
    x: spec.x,
    y: spec.y,
    fontSize: FONT.archItemMin,
    fontFamily: spec.font.latin,
    fontFamilyCjk: spec.font.cjk,
    fill: DIAGRAM.cardInk,
    anchor: spec.anchor ?? 'middle',
    weight: 500,
  });
}

/** 等距图的竖向占比：值域到像素高度的换算。 */
export function isoHeights(values: number[], maxHeight: number): { heights: number[]; scale: number } {
  const max = Math.max(...values.map((value) => Math.abs(value)), 1);
  return {
    heights: values.map((value) => Math.max(4, (Math.abs(value) / max) * maxHeight)),
    scale: max,
  };
}

/** 在区域内为 n 个柱位解出等距排布的原点与间距。 */
export function isoRow(area: Rect, count: number, size: number): { origins: { x: number; y: number }[]; size: number } {
  const stepX = area.width / Math.max(1, count);
  const baseY = area.y + area.height * 0.72;
  const origins = Array.from({ length: count }, (_, index) => ({
    x: area.x + stepX * (index + 0.5),
    y: baseY,
  }));
  return { origins, size: Math.min(size, stepX * 0.62) };
}
