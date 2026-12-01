import { attrs, el } from './attrs.js';

export interface SvgDocumentOptions {
  width: number;
  height: number;
  background?: string;
  title?: string;
}

export function svgDocument(options: SvgDocumentOptions, body: string, defs = ''): string {
  const { width, height, background = '#ffffff', title } = options;
  // 透明底：整块背景矩形都不画，而不是画一个 fill="none" 的空矩形
  const backgroundRect = background === 'none' ? '' : el('rect', { x: 0, y: 0, width, height, fill: background });
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" ${attrs({ width, height, viewBox: `0 0 ${width} ${height}` })}>`,
    title ? el('title', {}, escapeText(title)) : '',
    defs,
    backgroundRect,
    body,
    '</svg>',
  ].join('');
}

export function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
