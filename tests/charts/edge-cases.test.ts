import { describe, expect, it } from 'vitest';
import { renderDiagram } from '../../src/core/render.js';
import type { DiagramData } from '../../src/core/types.js';
import type { DiagramType } from '../../src/core/charts/registry.js';

const edgeCases: { name: string; type: DiagramType; data: DiagramData }[] = [
  {
    name: '单节点环形图',
    type: 'Cycle',
    data: { title: '单节点', items: [{ id: 'a', label: '唯一' }] },
  },
  {
    name: '双节点环形图',
    type: 'Cycle',
    data: { title: '双节点', items: [{ id: 'a', label: '甲' }, { id: 'b', label: '乙' }] },
  },
  {
    name: '单步骤流程图',
    type: 'Process',
    data: { title: '单步骤', items: [{ id: 'a', label: '一步' }] },
  },
  {
    name: '单时间点时间轴',
    type: 'Timeline',
    data: { title: '单时间点', items: [{ id: 'a', label: '2026' }] },
  },
  {
    name: '单维度扇形图',
    type: 'Fan',
    data: { title: '单维度', items: [{ id: 'a', label: '一个' }] },
  },
  {
    name: '无描述条目',
    type: 'Pyramid',
    data: { title: '空描述', items: [{ id: 'a', label: '甲' }, { id: 'b', label: '乙' }] },
  },
  {
    name: '超长文本',
    type: 'Process',
    data: {
      title: '超长文本测试',
      items: [
        {
          id: 'a',
          label: '这是一个非常非常长的条目标题用来测试截断行为是否正常工作',
          description: '这也是一段很长的描述文字用于验证换行与截断逻辑是否正确处理各种边界情况',
        },
      ],
    },
  },
  {
    name: '大量条目',
    type: 'Process',
    data: {
      title: '十二条目',
      items: Array.from({ length: 12 }, (_, index) => ({
        id: `i${index}`,
        label: `步骤 ${index + 1}`,
      })),
    },
  },
];

describe('边界场景', () => {
  for (const testCase of edgeCases) {
    it(`${testCase.name} 渲染出合法 SVG`, () => {
      const svg = renderDiagram(testCase.data, { type: testCase.type, seed: 5 });
      expect(svg.startsWith('<svg')).toBe(true);
      expect(svg).not.toContain('undefined');
      expect(svg).not.toContain('NaN');
    });
  }

  it('大量条目时节点不重叠画布', () => {
    const svg = renderDiagram(edgeCases[7]!.data, { type: 'Process', seed: 5 });
    const ys = [...svg.matchAll(/<g transform="translate\(([\d.]+), ([\d.]+)\)"/g)].map((match) =>
      Number(match[2]),
    );
    expect(ys.every((y) => y >= 0 && y <= 720)).toBe(true);
  });
});
