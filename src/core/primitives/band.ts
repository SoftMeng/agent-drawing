import { jitter, roughRectPath } from '../shape/paths.js';
import { annularSectorPath, type ArcGeometry } from '../shape/arc.js';
import { el } from './attrs.js';

export interface PanelOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  /** 四角圆角；给单个值则四角相同 */
  radius?: number | { tl?: number; tr?: number; br?: number; bl?: number };
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  /** 手绘风格：边框带确定性起伏 */
  handDrawn?: boolean;
  seed?: number;
}

/** 面片：四角可独立圆角的面。表格表头（上方圆）与轨道条（右方圆）共用此语义。 */
export function renderPanel(options: PanelOptions): string {
  const { x, y, width, height, fill, stroke, strokeWidth, opacity } = options;

  if (options.handDrawn) {
    return el('path', {
      d: roughRectPath(width, height, options.seed ?? 0),
      fill,
      stroke,
      'stroke-width': strokeWidth,
      'stroke-linejoin': 'round',
      opacity,
      transform: `translate(${x}, ${y})`,
    });
  }

  const limit = Math.min(width / 2, height / 2);
  const radius = options.radius ?? 0;
  const r = {
    tl: Math.min(typeof radius === 'number' ? radius : (radius.tl ?? 0), limit),
    tr: Math.min(typeof radius === 'number' ? radius : (radius.tr ?? 0), limit),
    br: Math.min(typeof radius === 'number' ? radius : (radius.br ?? 0), limit),
    bl: Math.min(typeof radius === 'number' ? radius : (radius.bl ?? 0), limit),
  };

  const d = [
    `M ${x + r.tl} ${y}`,
    `H ${x + width - r.tr}`,
    `Q ${x + width} ${y} ${x + width} ${y + r.tr}`,
    `V ${y + height - r.br}`,
    `Q ${x + width} ${y + height} ${x + width - r.br} ${y + height}`,
    `H ${x + r.bl}`,
    `Q ${x} ${y + height} ${x} ${y + height - r.bl}`,
    `V ${y + r.tl}`,
    `Q ${x} ${y} ${x + r.tl} ${y}`,
    'Z',
  ].join(' ');

  return el('path', {
    d,
    fill,
    stroke,
    'stroke-width': strokeWidth,
    'stroke-linejoin': 'round',
    opacity,
  });
}

export interface BandOptions {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  /** 圆角半径；topInset 存在时忽略 */
  radius?: number;
  /** 顶部两侧内收量（梯形层） */
  topInset?: number;
  /** 顶部两角跟随容器圆角：色条高度不足圆角时走弧线，不越出容器轮廓 */
  topRadius?: number;
  opacity?: number;
  handDrawn?: boolean;
  seed?: number;
}

/** 带：矩形 / 圆角面板 / 条形 / 梯形层 / 容器顶部色条。 */
export function renderBand(options: BandOptions): string {
  const { x, y, width, height, fill, stroke, strokeWidth, radius, topInset, opacity } = options;
  const handDrawn = options.handDrawn ?? false;

  if (options.topRadius !== undefined) {
    const r = Math.min(options.topRadius, width / 2);
    const h = Math.min(height, r);
    if (h <= 0) return '';
    // 弧线在色条高度处的水平偏移：圆心在 (x+r, y+r)
    const k = Math.sqrt(r * r - (r - h) * (r - h));
    const d = [
      `M ${x + r - k} ${y + h}`,
      `A ${r} ${r} 0 0 1 ${x + r} ${y}`,
      `H ${x + width - r}`,
      `A ${r} ${r} 0 0 1 ${x + width - r + k} ${y + h}`,
      'Z',
    ].join(' ');
    return el('path', { d, fill, stroke: 'none', opacity });
  }

  if (topInset !== undefined) {
    const j = (value: number) => value + (handDrawn ? jitter(options.seed ?? 0, 1) * 3 : 0);
    const d = [
      `M ${j(x + topInset)} ${j(y)}`,
      `L ${j(x + width - topInset)} ${j(y)}`,
      `L ${j(x + width)} ${j(y + height)}`,
      `L ${j(x)} ${j(y + height)}`,
      'Z',
    ].join(' ');

    const layers = [el('path', { d, fill, stroke: 'none' })];
    if (stroke) {
      layers.push(el('path', { d, fill: 'none', stroke, 'stroke-width': strokeWidth, 'stroke-linejoin': 'round' }));
    }
    return layers.join('');
  }

  const r = Math.min(radius ?? 0, width / 2, height / 2);
  return el('rect', {
    x,
    y,
    width,
    height,
    rx: r || undefined,
    fill,
    stroke,
    'stroke-width': strokeWidth,
    opacity,
  });
}

export interface SectorOptions {
  arc: ArcGeometry;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}

/** 扇形面片：旭日图的环带。 */
export function renderSector(options: SectorOptions): string {
  const { arc, fill, stroke, strokeWidth, opacity } = options;
  return el('path', {
    d: annularSectorPath(arc),
    fill,
    stroke,
    'stroke-width': strokeWidth,
    'stroke-linejoin': 'round',
    opacity,
  });
}
