import { el } from './attrs.js';

/** 实心圆点：轴线节点、枢纽等。 */
export function renderDot(options: {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
}): string {
  const { cx, cy, r, fill, stroke, strokeWidth, opacity } = options;
  return el('circle', { cx, cy, r, fill, stroke, 'stroke-width': strokeWidth, opacity });
}

/** 序号徽标：圆点 + 居中数字。 */
export function renderBadge(options: {
  x: number;
  y: number;
  value: number | string;
  size?: number;
  fill: string;
  textColor: string;
  ringColor?: string;
  fontFamily?: string;
}): string {
  const { x, y, value, size = 18, fill, textColor, ringColor, fontFamily } = options;
  const fontSize = Math.round(size * 0.9);

  return el(
    'g',
    { transform: `translate(${x}, ${y})` },
    el('circle', {
      cx: size,
      cy: size,
      r: size,
      fill,
      stroke: ringColor,
      'stroke-width': ringColor ? 2 : undefined,
    }) +
      el('text', {
        x: size,
        y: size + size / 3,
        'text-anchor': 'middle',
        'font-size': fontSize,
        'font-weight': 'bold',
        fill: textColor,
        'font-family': fontFamily,
      }, String(value)),
  );
}
