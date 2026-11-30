import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';
import { CHART_FIXTURES } from '../fixtures/charts.js';

const CANVAS = { width: 1280, height: 720 };

/**
 * 路径写法统一：只用绝对命令，小数点前带 0。
 * 输出只有一种写法，外部工具与自检脚本才好解析。
 */
describe('SVG 路径写法统一', () => {
  for (const type of DIAGRAM_TYPES) {
    it(`${type} 的路径都是绝对命令`, () => {
      const svg = renderDiagram(CHART_FIXTURES[type], { type, seed: 7, ...CANVAS });
      const paths = [...svg.matchAll(/\sd="([^"]*)"/g)].map((match) => match[1]!);
      expect(paths.length).toBeGreaterThan(0);

      for (const d of paths) {
        expect(d, `相对命令：${d}`).not.toMatch(/[a-z]/);
        expect(d, `省略前导 0 的小数：${d}`).not.toMatch(/(^|[\s,])-?\.\d/);
      }
    });
  }
});
