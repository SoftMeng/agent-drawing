import { el } from './attrs.js';

/** 线性渐变定义：缎带渐变流、容器受光面用。 */
export function linearGradientDef(id: string, from: string, to: string, horizontal = true): string {
  const stops =
    el('stop', { offset: '0%', 'stop-color': from }) +
    el('stop', { offset: '100%', 'stop-color': to });
  return el(
    'linearGradient',
    {
      id,
      x1: '0%',
      y1: '0%',
      x2: horizontal ? '100%' : '0%',
      y2: horizontal ? '0%' : '100%',
    },
    stops,
  );
}
