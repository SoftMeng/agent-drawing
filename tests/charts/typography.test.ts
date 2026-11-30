import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';
import { CHART_FIXTURES } from '../fixtures/charts.js';
import { overlaps, textBoxes } from './svg-text.js';

const CANVASES = [
  { width: 1280, height: 720 },
  { width: 960, height: 540 },
  { width: 1920, height: 1080 },
];

/**
 * 排版不变量：文字按真实字宽算出来的盒子，必须在画布内，且互不重叠。
 * 这两条正是「字压字」「字出界」两类缺陷的守门。
 */
describe('文字排版不变量', () => {
  for (const canvas of CANVASES) {
    for (const type of DIAGRAM_TYPES) {
      it(`${type} 在 ${canvas.width}×${canvas.height} 上文字不出界、不重叠`, () => {
        const svg = renderDiagram(CHART_FIXTURES[type], { type, seed: 7, ...canvas });
        const boxes = textBoxes(svg);

        for (const box of boxes) {
          expect(box.minX, `${type} 文字「${box.text}」左出界`).toBeGreaterThanOrEqual(-2);
          expect(box.maxX, `${type} 文字「${box.text}」右出界`).toBeLessThanOrEqual(canvas.width + 2);
          expect(box.minY, `${type} 文字「${box.text}」上出界`).toBeGreaterThanOrEqual(-2);
          expect(box.maxY, `${type} 文字「${box.text}」下出界`).toBeLessThanOrEqual(canvas.height + 2);
        }

        for (let i = 0; i < boxes.length; i += 1) {
          for (let j = i + 1; j < boxes.length; j += 1) {
            const a = boxes[i]!;
            const b = boxes[j]!;
            expect(
              overlaps(a, b),
              `${type} 文字重叠：「${a.text}」与「${b.text}」`,
            ).toBe(false);
          }
        }
      });
    }
  }
});
