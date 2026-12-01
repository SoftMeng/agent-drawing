import { el } from './attrs.js';
import { SHADOW } from '../design/tokens.js';

export interface SurfaceShadow {
  dx: number;
  dy: number;
  alpha: number;
}

export interface SurfaceOptions {
  /** 面片路径：局部坐标，几何由调用方给，surface 只管表面质感 */
  path: string;
  /** 面片位置 */
  x?: number;
  y?: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  /** 落影：同形状克隆平移；缺省无影 */
  shadow?: SurfaceShadow;
  opacity?: number;
}

/** 容器面片：底色 + 可选落影 + 可选描边。落影绘于本体之前。 */
export function renderSurface(options: SurfaceOptions): string {
  const { path, x = 0, y = 0, fill, stroke, strokeWidth, shadow, opacity } = options;
  const parts: string[] = [];

  if (shadow) {
    parts.push(
      el('path', {
        d: path,
        fill: SHADOW.ink,
        stroke: 'none',
        opacity: shadow.alpha,
        transform: `translate(${x + shadow.dx}, ${y + shadow.dy})`,
      }),
    );
  }
  parts.push(
    el('path', {
      d: path,
      fill,
      stroke: 'none',
      opacity,
      transform: x || y ? `translate(${x}, ${y})` : undefined,
    }),
  );
  if (stroke) {
    parts.push(
      el('path', {
        d: path,
        fill: 'none',
        stroke,
        'stroke-width': strokeWidth,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        opacity,
        transform: x || y ? `translate(${x}, ${y})` : undefined,
      }),
    );
  }
  return parts.join('');
}
