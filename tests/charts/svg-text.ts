import { metricsFor } from '../../src/core/text/metrics.js';

/**
 * 从渲染结果里读出文字盒：位置、字号、锚点、文本内容。
 * 宽度按真实字体度量算，与渲染出来的字宽一致。
 */

export interface TextBox {
  text: string;
  x: number;
  /** 首行基线 */
  y: number;
  fontSize: number;
  anchor: 'start' | 'middle' | 'end';
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function attr(tag: string, name: string): string | undefined {
  const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return match?.[1];
}

/** 解析 SVG 里的每个 <text>，返回它们的包围盒（含分组位移）。 */
export function textBoxes(svg: string, fontId = 'clean'): TextBox[] {
  const metrics = metricsFor(fontId);
  const boxes: TextBox[] = [];
  const stack: { dx: number; dy: number }[] = [];
  let dx = 0;
  let dy = 0;
  let pending: string | undefined;
  let content = '';

  const tags = /<(\/?)(\w+)\b([^>]*?)(\/?)>|([^<]+)/g;
  let match: RegExpExecArray | null;

  const emit = (attributes: string): void => {
    const x = Number(attr(attributes, 'x') ?? 0) + dx;
    const y = Number(attr(attributes, 'y') ?? 0) + dy;
    const fontSize = Number(attr(attributes, 'font-size') ?? 12);
    const anchor = (attr(attributes, 'text-anchor') ?? 'start') as TextBox['anchor'];
    const text = content.replace(/<[^>]*>/g, '');

    const width = metrics.width(text, fontSize);
    const minX = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;

    boxes.push({
      text,
      x,
      y,
      fontSize,
      anchor,
      minX,
      maxX: minX + width,
      minY: y - fontSize * 0.8,
      maxY: y + fontSize * 0.2,
    });
  };

  while ((match = tags.exec(svg)) !== null) {
    const closing = match[1] === '/';
    const tag = match[2];
    const attributes = match[3] ?? '';
    const raw = match[5];

    if (tag === 'g') {
      if (closing) {
        const popped = stack.pop();
        if (popped) {
          dx = popped.dx;
          dy = popped.dy;
        }
        continue;
      }
      const translate = attributes.match(/translate\((-?[\d.]+),\s*(-?[\d.]+)\)/);
      if (translate) {
        stack.push({ dx, dy });
        dx += Number(translate[1]);
        dy += Number(translate[2]);
      }
      continue;
    }

    if (tag === 'text' && !closing) {
      pending = attributes;
      content = '';
      continue;
    }

    if (tag === 'text' && closing && pending !== undefined) {
      emit(pending);
      pending = undefined;
      content = '';
      continue;
    }

    if (pending !== undefined && raw !== undefined) content += raw;
  }

  return boxes;
}

/** 两个文字盒是否相交（留 1px 容差，描边与光晕不算重叠）。 */
export function overlaps(a: TextBox, b: TextBox): boolean {
  const gap = 1;
  return (
    a.minX < b.maxX - gap &&
    b.minX < a.maxX - gap &&
    a.minY < b.maxY - gap &&
    b.minY < a.maxY - gap
  );
}
