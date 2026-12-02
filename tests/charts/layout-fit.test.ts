import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';
import { contentArea } from '../../src/core/design/tokens.js';
import { CHART_FIXTURES } from '../fixtures/charts.js';

const CANVASES = [
  { width: 1280, height: 720 },
  { width: 960, height: 540 },
  { width: 1920, height: 1080 },
];

/** 至少在一个主轴上占满内容区的比例下限 */
const FILL_RATIO = 0.6;

interface Box {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** 解析 path 的 d，收集所有坐标点（含控制点与圆弧终点）。 */
function pathPoints(d: string): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const tokens = d.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g) ?? [];
  let index = 0;
  let cursor = { x: 0, y: 0 };
  let last = 'M';

  const take = () => Number(tokens[index++]);

  while (index < tokens.length) {
    const token = tokens[index]!;
    if (/[A-Za-z]/.test(token)) {
      last = token.toUpperCase();
      index++;
    } else if (last === 'M') {
      last = 'L';
    } else if (last === 'm') {
      last = 'l';
    }

    switch (last) {
      case 'M':
      case 'L':
        cursor = { x: take(), y: take() };
        points.push(cursor);
        break;
      case 'H':
        cursor = { x: take(), y: cursor.y };
        points.push(cursor);
        break;
      case 'V':
        cursor = { x: cursor.x, y: take() };
        points.push(cursor);
        break;
      case 'Q': {
        const x1 = take();
        const y1 = take();
        cursor = { x: take(), y: take() };
        points.push({ x: x1, y: y1 }, cursor);
        break;
      }
      case 'C': {
        const x1 = take();
        const y1 = take();
        const x2 = take();
        const y2 = take();
        cursor = { x: take(), y: take() };
        points.push({ x: x1, y: y1 }, { x: x2, y: y2 }, cursor);
        break;
      }
      case 'S': {
        const x2 = take();
        const y2 = take();
        cursor = { x: take(), y: take() };
        points.push({ x: x2, y: y2 }, cursor);
        break;
      }
      case 'T':
        cursor = { x: take(), y: take() };
        points.push(cursor);
        break;
      case 'A':
        take();
        take();
        take();
        take();
        take();
        cursor = { x: take(), y: take() };
        points.push(cursor);
        break;
      default:
        index++;
        break;
    }
  }

  return points;
}

/** 遍历 SVG，叠加分组位移，收集所有绘制坐标。 */
function collectPoints(svg: string): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const stack: { dx: number; dy: number }[] = [];
  let dx = 0;
  let dy = 0;

  const tags = /<(\/?)([a-z]+)\b([^>]*?)\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = tags.exec(svg)) !== null) {
    const closing = match[1] === '/';
    const tag = (match[2] ?? '').toLowerCase();
    const attrs = match[3] ?? '';

    if (tag === 'g') {
      const translate = attrs.match(/translate\((-?[\d.]+),\s*(-?[\d.]+)\)/);
      if (closing) {
        const popped = stack.pop();
        if (popped) {
          dx = popped.dx;
          dy = popped.dy;
        }
      } else if (translate) {
        stack.push({ dx, dy });
        dx += Number(translate[1]);
        dy += Number(translate[2]);
      }
      continue;
    }

    // 元素级位移：原语（renderSurface 等）把 x/y 写在自身 transform 上
    const own = attrs.match(/translate\((-?[\d.]+),\s*(-?[\d.]+)\)/);
    const ox = dx + (own ? Number(own[1]) : 0);
    const oy = dy + (own ? Number(own[2]) : 0);

    if (tag === 'path') {
      const d = attrs.match(/\sd="([^"]*)"/)?.[1];
      if (d) points.push(...pathPoints(d).map((point) => ({ x: point.x + ox, y: point.y + oy })));
      continue;
    }

    if (tag === 'circle') {
      const cx = attrs.match(/\scx="(-?[\d.]+)"/)?.[1];
      const cy = attrs.match(/\scy="(-?[\d.]+)"/)?.[1];
      const r = attrs.match(/\sr="(-?[\d.]+)"/)?.[1];
      if (cx !== undefined && cy !== undefined && r !== undefined) {
        const x = Number(cx) + dx;
        const y = Number(cy) + dy;
        const radius = Number(r);
        points.push({ x: x - radius, y: y - radius }, { x: x + radius, y: y + radius });
      }
      continue;
    }

    if (tag === 'rect') {
      const x = attrs.match(/\sx="(-?[\d.]+)"/)?.[1];
      const y = attrs.match(/\sy="(-?[\d.]+)"/)?.[1];
      const width = attrs.match(/\swidth="(-?[\d.]+)"/)?.[1];
      const height = attrs.match(/\sheight="(-?[\d.]+)"/)?.[1];
      if (x !== undefined && y !== undefined && width !== undefined && height !== undefined) {
        points.push(
          { x: Number(x) + ox, y: Number(y) + oy },
          { x: Number(x) + dx + Number(width), y: Number(y) + dy + Number(height) },
        );
      }
      continue;
    }

    if (tag === 'text') {
      const x = attrs.match(/\sx="(-?[\d.]+)"/)?.[1];
      const y = attrs.match(/\sy="(-?[\d.]+)"/)?.[1];
      if (x !== undefined && y !== undefined) {
        points.push({ x: Number(x) + ox, y: Number(y) + oy });
      }
    }
  }

  return points;
}

/** 画布内实际绘制内容的包围盒（不含标题带）。 */
function contentBox(svg: string, areaTop: number): Box {
  const inContent = collectPoints(svg).filter((point) => point.y >= areaTop - 2);
  const xs = inContent.map((point) => point.x);
  const ys = inContent.map((point) => point.y);

  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  };
}

describe('图表撑满内容区', () => {
  for (const canvas of CANVASES) {
    for (const type of DIAGRAM_TYPES) {
      it(`${type} 在 ${canvas.width}×${canvas.height} 上占满内容区且不越界`, () => {
        const svg = renderDiagram(CHART_FIXTURES[type], { type, seed: 7, ...canvas });
        const area = contentArea(canvas.width, canvas.height);
        const box = contentBox(svg, area.y);

        const fillWidth = (box.maxX - box.minX) / area.width;
        const fillHeight = (box.maxY - box.minY) / area.height;

        expect(
          Math.max(fillWidth, fillHeight),
          `宽度占比 ${(fillWidth * 100).toFixed(0)}%，高度占比 ${(fillHeight * 100).toFixed(0)}%`,
        ).toBeGreaterThanOrEqual(FILL_RATIO);

        expect(box.minX).toBeGreaterThanOrEqual(-2);
        expect(box.minY).toBeGreaterThanOrEqual(-2);
        expect(box.maxX).toBeLessThanOrEqual(canvas.width + 2);
        expect(box.maxY).toBeLessThanOrEqual(canvas.height + 2);
      });
    }
  }
});
