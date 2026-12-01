import { describe, expect, it } from 'vitest';
import { buildDot } from '../../../src/core/layout/engines/dot.js';
import type { EngineRequest } from '../../../src/core/layout/engines/types.js';
import { spacingFor } from '../../../src/core/layout/spacing.js';

const base: EngineRequest = {
  nodes: [
    { id: 'a', width: 120, height: 48 },
    { id: 'b', width: 120, height: 48 },
  ],
  edges: [{ id: 'e1', from: 'a', to: 'b', label: '下一步' }],
  groups: [],
  rankdir: 'LR',
  spacing: spacingFor(undefined),
  area: { x: 0, y: 0, width: 1000, height: 600 },
};

describe('buildDot', () => {
  it('节点尺寸按 1px = 1pt 折算为英寸', () => {
    const dot = buildDot(base, { nodesep: 36, ranksep: 72 }).source;
    expect(dot).toContain('n0 [width=1.6667, height=0.6667];');
  });

  it('节点名与业务 id 解耦，特殊字符不会破坏语法', () => {
    const dot = buildDot(
      { ...base, nodes: [{ id: 'a b"c', width: 72, height: 36 }], edges: [] },
      { nodesep: 36, ranksep: 72 },
    ).source;
    expect(dot).toContain('n0 [width=1, height=0.5];');
    expect(dot).not.toContain('a b"c');
  });

  it('分组渲染成 cluster 子图并保留标签', () => {
    const dot = buildDot(
      { ...base, groups: [{ id: 'g1', label: '感知层', childIds: ['a', 'b'] }] },
      { nodesep: 36, ranksep: 72 },
    ).source;
    expect(dot).toContain('subgraph cluster_c0 {');
    expect(dot).toContain('label="感知层";');
  });

  it('嵌套分组按父子关系内嵌', () => {
    const dot = buildDot(
      {
        ...base,
        groups: [
          { id: 'outer', label: '外', childIds: [] },
          { id: 'inner', label: '内', parentId: 'outer', childIds: ['a', 'b'] },
        ],
      },
      { nodesep: 36, ranksep: 72 },
    ).source;
    const outerAt = dot.indexOf('subgraph cluster_c0');
    const innerAt = dot.indexOf('subgraph cluster_c1');
    expect(innerAt).toBeGreaterThan(outerAt);
    expect(dot.slice(outerAt, innerAt)).toContain('subgraph cluster_c0');
  });

  it('边标签被引号包裹并转义', () => {
    const dot = buildDot(
      { ...base, edges: [{ id: 'e', from: 'a', to: 'b', label: '说"好"' }] },
      { nodesep: 36, ranksep: 72 },
    ).source;
    expect(dot).toContain('label="说\\"好\\""]');
  });

  it('引用不存在的节点时跳过该边', () => {
    const dot = buildDot(
      { ...base, edges: [{ id: 'e', from: 'a', to: 'ghost' }] },
      { nodesep: 36, ranksep: 72 },
    ).source;
    expect(dot).not.toContain('->');
  });

  it('间距与方向写入图属性', () => {
    const dot = buildDot({ ...base, rankdir: 'TB' }, { nodesep: 36, ranksep: 72 }).source;
    expect(dot).toContain('rankdir=TB');
    expect(dot).toContain('nodesep=0.5');
    expect(dot).toContain('ranksep=1');
  });
});
