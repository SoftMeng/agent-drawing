import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import { DIAGRAM_TYPES } from '../../src/core/charts/registry.js';
import { normalizeData } from '../../src/core/normalize.js';
import { AppError } from '../../src/core/errors.js';
import { CHART_FIXTURES } from '../fixtures/charts.js';

const fixtures = CHART_FIXTURES;

describe('renderDiagram', () => {
  for (const type of DIAGRAM_TYPES) {
    it(`${type} 输出结构完整的 SVG`, () => {
      const svg = renderDiagram(fixtures[type], { type, seed: 7 });
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg.trimEnd().endsWith('</svg>')).toBe(true);
      expect(svg).toContain('viewBox="0 0 1280 720"');
    });

    it(`${type} 坐标中不含 undefined / NaN`, () => {
      const svg = renderDiagram(fixtures[type], { type, seed: 7 });
      expect(svg).not.toContain('undefined');
      expect(svg).not.toContain('NaN');
    });
  }

  it('同输入同输出', () => {
    const first = renderDiagram(fixtures.Process, { type: 'Process', seed: 3 });
    const second = renderDiagram(fixtures.Process, { type: 'Process', seed: 3 });
    expect(first).toBe(second);
  });

  it('不同 seed 在手绘主题下产生不同的抖动', () => {
    const first = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'napkin', seed: 1 });
    const second = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'napkin', seed: 2 });
    expect(first).not.toBe(second);
  });

  it('规范主题不引入随机性', () => {
    const first = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'clean', seed: 1 });
    const second = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'clean', seed: 2 });
    expect(first).toBe(second);
  });

  it('主题切换会改变产出', () => {
    const clean = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'clean' });
    const napkin = renderDiagram(fixtures.Process, { type: 'Process', themeId: 'napkin' });
    expect(clean).not.toBe(napkin);
  });

  it('自定义画布尺寸生效', () => {
    const svg = renderDiagram(fixtures.Process, { type: 'Process', width: 800, height: 600 });
    expect(svg).toContain('viewBox="0 0 800 600"');
  });
});

describe('normalizeData', () => {
  it('补齐缺失的 id', () => {
    const result = normalizeData({ title: 'x', items: [{ id: '', label: 'A' }] }, 'Process');
    expect(result.items[0]?.id).toBe('item-0');
  });

  it('裁剪超长文本', () => {
    const result = normalizeData({ title: 'x', items: [{ id: 'a', label: 'L'.repeat(200) }] }, 'Process');
    expect(result.items[0]?.label.length).toBeLessThanOrEqual(80);
  });

  it('空数据抛 AppError', () => {
    expect(() => normalizeData({ title: 'x', items: [] }, 'Process')).toThrow(AppError);
  });

  it('Table 类型从 items 兜底出表格', () => {
    const result = normalizeData(
      { title: 'x', items: [{ id: 'a', label: '性能', group: '维度', description: '优秀' }] },
      'Table',
    );
    expect(result.tableData?.headers.length).toBeGreaterThan(0);
  });

  it('Universal 类型从 items 兜底出线性图', () => {
    const result = normalizeData(
      { title: 'x', items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }] },
      'Universal',
    );
    expect(result.graphData?.nodes).toHaveLength(2);
    expect(result.graphData?.edges).toHaveLength(1);
  });
});
