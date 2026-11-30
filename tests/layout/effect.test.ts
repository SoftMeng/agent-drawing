import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import type { DiagramData } from '../../src/core/types.js';
import type { LayoutSpec } from '../../src/core/layout/types.js';
import { CHART_FIXTURES } from '../fixtures/charts.js';

const processData: DiagramData = {
  title: '产品开发生命周期',
  items: [
    { id: 'a', label: '构思', description: '梳理核心场景' },
    { id: 'b', label: '设计', description: '产出交互原型' },
    { id: 'c', label: '开发' },
    { id: 'd', label: '测试' },
    { id: 'e', label: '部署' },
  ],
};

const timelineData: DiagramData = {
  title: '2026 路线图',
  items: [
    { id: 'a', label: 'Q1', description: '基础平台上线' },
    { id: 'b', label: 'Q2', description: '核心功能交付' },
    { id: 'c', label: 'Q3' },
    { id: 'd', label: 'Q4' },
  ],
};

const barData: DiagramData = {
  title: '季度营收',
  items: [
    { id: 'a', label: 'Q1', value: 128 },
    { id: 'b', label: 'Q2', value: 214 },
    { id: 'c', label: 'Q3', value: 302 },
  ],
};

function render(data: DiagramData, layout?: LayoutSpec): string {
  return renderDiagram(data, { type: 'Process', seed: 7, layout });
}

function nodeXs(svg: string): number[] {
  return [...svg.matchAll(/<g transform="translate\(([-\d.]+), ([-\d.]+)\)"/g)].map((match) => Number(match[1]));
}

/** 节点组的几何：分组起点 + 路径中的最大纵坐标（即节点高度）。 */
function nodeBoxes(svg: string): { x: number; y: number; height: number }[] {
  return svg
    .split('<g transform="translate(')
    .slice(1)
    .map((chunk) => {
      const group = chunk.slice(0, chunk.indexOf('</g>'));
      const [x = '0', y = '0'] = group.slice(0, group.indexOf(')')).split(',');
      const ys = [...group.matchAll(/[MLVQ]\s*-?[\d.]+\s+(-?[\d.]+)/g)].map((match) => Number(match[1]));
      return { x: Number(x), y: Number(y), height: ys.length > 0 ? Math.max(...ys) : 0 };
    })
    .filter((box) => box.height > 0);
}

describe('布局意图的默认值', () => {
  it('空布局与不传布局等价', () => {
    expect(render(processData, {})).toBe(render(processData));
  });

  it('数据自带的布局不改变未开启提示时的输出', () => {
    expect(render({ ...processData, layout: { density: 'balanced' } })).toBe(render(processData));
  });

  it('未知的 emphasis id 不产生任何影响', () => {
    expect(render(processData, { emphasis: ['不存在'] })).toBe(render(processData));
  });
});

describe('布局意图改变几何', () => {
  it('density 影响节点排布', () => {
    const base = render(processData);
    const compact = render(processData, { density: 'compact' });
    const spacious = render(processData, { density: 'spacious' });
    expect(compact).not.toBe(base);
    expect(spacious).not.toBe(base);
    expect(nodeXs(compact)).not.toEqual(nodeXs(base));
  });

  it('density 影响条形图的行距', () => {
    const base = renderDiagram(barData, { type: 'Bar', seed: 7 });
    const compact = renderDiagram(barData, { type: 'Bar', seed: 7, layout: { density: 'compact' } });
    expect(compact).not.toBe(base);
  });

  it('direction 改变时间轴的走向', () => {
    const base = renderDiagram(timelineData, { type: 'Timeline', seed: 7 });
    const vertical = renderDiagram(timelineData, { type: 'Timeline', seed: 7, layout: { direction: 'vertical' } });
    expect(vertical).not.toBe(base);
  });

  it('纵向时间轴的卡片完整落在画布内', () => {
    const svg = renderDiagram(timelineData, { type: 'Timeline', seed: 7, layout: { direction: 'vertical' } });
    const bottoms = nodeBoxes(svg).map((box) => box.y + box.height);
    expect(bottoms.length).toBeGreaterThan(0);
    expect(Math.max(...bottoms)).toBeLessThanOrEqual(720);
  });

  it('direction 改变流程图的排列方向', () => {
    const base = renderDiagram(processData, { type: 'Process', seed: 7 });
    const vertical = renderDiagram(processData, { type: 'Process', seed: 7, layout: { direction: 'vertical' } });
    expect(vertical).not.toBe(base);
  });

  it('emphasis 强化目标节点的描边', () => {
    const base = render(processData);
    const emphasized = render(processData, { emphasis: ['a'] });
    expect(emphasized).not.toBe(base);
    expect(emphasized).toContain('stroke-width="2.4"');
    expect(base).not.toContain('stroke-width="2.4"');
  });

  it('nodeSizes 改变节点尺寸', () => {
    const base = render(processData);
    const wide = render(processData, { nodeSizes: [{ id: 'a', width: 'wide' }] });
    expect(wide).not.toBe(base);
    expect(nodeXs(wide)).not.toEqual(nodeXs(base));
  });

  it('nodeSizes 在环形类图表中同样生效', () => {
    for (const type of ['Cycle', 'Fan'] as const) {
      const data = CHART_FIXTURES[type];
      const base = renderDiagram(data, { type, seed: 7 });
      const wide = renderDiagram(data, { type, seed: 7, layout: { nodeSizes: [{ id: 'a', width: 'wide' }] } });
      expect(wide, type).not.toBe(base);
    }
  });

  it('nodeSizes 在时间轴中同样生效', () => {
    const base = renderDiagram(timelineData, { type: 'Timeline', seed: 7 });
    const wide = renderDiagram(timelineData, {
      type: 'Timeline',
      seed: 7,
      layout: { nodeSizes: [{ id: 'a', width: 'wide' }] },
    });
    expect(wide).not.toBe(base);
  });

  it('高度档位只作用于指定节点，不牵连同行其他节点', () => {
    const svg = render(processData, { nodeSizes: [{ id: 'a', height: 'tall' }] });
    const heights = nodeBoxes(svg).map((box) => box.height);
    expect(heights.length).toBeGreaterThan(1);
    expect(Math.max(...heights)).toBeGreaterThan(Math.min(...heights));
  });
});

describe('布局意图的优先级', () => {
  it('调用方参数覆盖数据自带的布局', () => {
    const data: DiagramData = { ...processData, layout: { density: 'compact' } };
    const fromData = renderDiagram(data, { type: 'Process', seed: 7 });
    const overridden = renderDiagram(data, { type: 'Process', seed: 7, layout: { density: 'spacious' } });
    const explicit = renderDiagram(processData, { type: 'Process', seed: 7, layout: { density: 'spacious' } });

    expect(overridden).toBe(explicit);
    expect(overridden).not.toBe(fromData);
  });

  it('调用方只覆盖指定字段，其余保留数据侧的意图', () => {
    const data: DiagramData = { ...processData, layout: { density: 'compact', emphasis: ['a'] } };
    const merged = renderDiagram(data, { type: 'Process', seed: 7, layout: { density: 'spacious' } });
    const expected = renderDiagram(processData, {
      type: 'Process',
      seed: 7,
      layout: { density: 'spacious', emphasis: ['a'] },
    });
    expect(merged).toBe(expected);
  });
});
