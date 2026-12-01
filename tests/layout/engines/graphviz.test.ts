import { describe, expect, it } from 'vitest';
import { layoutWithEngine } from '../../../src/core/layout/engines/index.js';
import { parseGraphviz } from '../../../src/core/layout/engines/graphviz-json.js';
import type { EngineRequest } from '../../../src/core/layout/engines/types.js';
import { spacingFor } from '../../../src/core/layout/spacing.js';

const request: EngineRequest = {
  nodes: [
    { id: 'a', width: 160, height: 60 },
    { id: 'b', width: 160, height: 60 },
    { id: 'c', width: 160, height: 60 },
  ],
  edges: [
    { id: 'e1', from: 'a', to: 'b', label: '调用' },
    { id: 'e2', from: 'b', to: 'c' },
  ],
  groups: [{ id: 'g1', label: '核心', childIds: ['a', 'b'] }],
  rankdir: 'LR',
  spacing: spacingFor(undefined),
  area: { x: 0, y: 0, width: 1136, height: 560 },
};

describe('graphviz 适配器', () => {
  it('节点盒尺寸与请求一致', () => {
    const layout = layoutWithEngine(request);
    const node = layout.nodes.find((item) => item.id === 'a');
    expect(node?.box.width).toBeCloseTo(160, 0);
    expect(node?.box.height).toBeCloseTo(60, 0);
  });

  it('边给出折线顶点与标签锚点', () => {
    const layout = layoutWithEngine(request);
    const edge = layout.edges.find((item) => item.id === 'e1');
    expect(edge?.points.length).toBeGreaterThan(1);
    expect(edge?.label).toBe('调用');
    expect(edge?.labelPoint).toBeDefined();
  });

  it('分组盒包住其子节点', () => {
    const layout = layoutWithEngine(request);
    const group = layout.groups.find((item) => item.id === 'g1');
    expect(group).toBeDefined();
    const child = layout.nodes.find((item) => item.id === 'a');
    expect(child).toBeDefined();
    expect(group!.box.x).toBeLessThanOrEqual(child!.box.x);
    expect(group!.box.y).toBeLessThanOrEqual(child!.box.y);
    expect(group!.box.x + group!.box.width).toBeGreaterThanOrEqual(child!.box.x + child!.box.width);
    expect(group!.box.y + group!.box.height).toBeGreaterThanOrEqual(child!.box.y + child!.box.height);
  });

  it('同输入同输出', () => {
    const first = layoutWithEngine(request);
    const second = layoutWithEngine(request);
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it('几何落在内容区内', () => {
    const layout = layoutWithEngine(request);
    for (const node of layout.nodes) {
      expect(node.box.x).toBeGreaterThanOrEqual(-1);
      expect(node.box.y).toBeGreaterThanOrEqual(-1);
      expect(node.box.x + node.box.width).toBeLessThanOrEqual(request.area.width + 1);
      expect(node.box.y + node.box.height).toBeLessThanOrEqual(request.area.height + 1);
    }
  });
});

describe('parseGraphviz', () => {
  it('折线末点为箭头落点，路径顺序从起点到终点', () => {
    const geometry = parseGraphviz(
      JSON.stringify({
        bb: '0,0,100,50',
        objects: [],
        edges: [{ _gvid: 0, tail: 0, head: 1, pos: 'e,90,25 10,25 50,25' }],
      }),
    );
    expect(geometry.edges[0]?.points).toEqual([
      { x: 10, y: 25 },
      { x: 50, y: 25 },
      { x: 90, y: 25 },
    ]);
  });

  it('y 轴翻转为 SVG 的向下方向', () => {
    const geometry = parseGraphviz(
      JSON.stringify({
        bb: '0,0,100,50',
        objects: [
          { _gvid: 0, name: 'n0', pos: '20,40', width: '1', height: '0.5' },
          { _gvid: 1, name: 'cluster_c0', bb: '0,0,100,50', nodes: [0] },
        ],
        edges: [],
      }),
    );
    expect(geometry.nodes[0]?.box.y).toBeCloseTo(10 - 18, 0);
    expect(geometry.groups[0]?.box.height).toBe(50);
  });
});
