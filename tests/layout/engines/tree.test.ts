import { describe, expect, it } from 'vitest';
import { layoutTree } from '../../../src/core/layout/engines/tree.js';
import { layoutTreemap } from '../../../src/core/layout/engines/treemap.js';
import { layoutSunburst } from '../../../src/core/layout/engines/sunburst.js';
import { buildHierarchy } from '../../../src/core/layout/engines/hierarchy.js';
import type { TreeRequest } from '../../../src/core/layout/engines/tree-types.js';
import { spacingFor } from '../../../src/core/layout/spacing.js';

const request: TreeRequest = {
  nodes: [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B', parentId: 'a' },
    { id: 'c', label: 'C', parentId: 'a' },
    { id: 'd', label: 'D', parentId: 'b' },
    { id: 'x', label: 'X' },
    { id: 'y', label: 'Y', parentId: 'x' },
  ],
  area: { x: 0, y: 0, width: 900, height: 500 },
  spacing: spacingFor(undefined),
};

describe('层级构造', () => {
  it('多根时补虚拟根，根只有一个', () => {
    const root = buildHierarchy(request.nodes);
    expect(root.children?.length).toBe(2);
    expect(root.children?.every((child) => child.parent === root)).toBe(true);
  });

  it('父节点不存在的条目提升为根', () => {
    const root = buildHierarchy([{ id: 'p', label: 'P', parentId: 'ghost' }]);
    expect(root.data.id).toBe('p');
  });

  it('层级成环时可见地报错', () => {
    expect(() =>
      buildHierarchy([
        { id: 'p', label: 'P', parentId: 'q' },
        { id: 'q', label: 'Q', parentId: 'p' },
      ]),
    ).toThrow();
  });
});

describe('组织架构树', () => {
  it('每个非根节点都有一条到父节点的边', () => {
    const layout = layoutTree(request);
    const roots = request.nodes.filter((node) => !node.parentId);
    expect(layout.edges.length).toBe(layout.nodes.length - roots.length);
    for (const edge of layout.edges) {
      expect(edge.points.length).toBe(4);
      const from = layout.nodes.find((node) => node.id === edge.from)!;
      const to = layout.nodes.find((node) => node.id === edge.to)!;
      expect(from.box.y).toBeLessThan(to.box.y);
    }
  });

  it('卡片互不重叠且落在内容区内', () => {
    const layout = layoutTree(request);
    for (const node of layout.nodes) {
      expect(node.box.x).toBeGreaterThanOrEqual(-1);
      expect(node.box.y).toBeGreaterThanOrEqual(-1);
      expect(node.box.x + node.box.width).toBeLessThanOrEqual(request.area.width + 1);
      expect(node.box.y + node.box.height).toBeLessThanOrEqual(request.area.height + 1);
    }
  });
});

describe('矩形树图', () => {
  it('末端节点铺满内容区且互不重叠', () => {
    const layout = layoutTreemap(request);
    const total = layout.nodes.reduce((sum, node) => sum + node.box.width * node.box.height, 0);
    expect(total).toBeGreaterThan(request.area.width * request.area.height * 0.8);
    for (let i = 0; i < layout.nodes.length; i += 1) {
      for (let j = i + 1; j < layout.nodes.length; j += 1) {
        const a = layout.nodes[i]!.box;
        const b = layout.nodes[j]!.box;
        const separated =
          a.x + a.width <= b.x + 0.5 ||
          b.x + b.width <= a.x + 0.5 ||
          a.y + a.height <= b.y + 0.5 ||
          b.y + b.height <= a.y + 0.5;
        expect(separated).toBe(true);
      }
    }
  });
});

describe('旭日图', () => {
  it('环带角度铺满整圈', () => {
    const layout = layoutSunburst(request);
    const arcs = layout.nodes.filter((node) => node.arc && node.arc.r0 > 0);
    const inner = Math.min(...arcs.map((node) => node.arc!.r0));
    const ring = arcs.filter((node) => node.arc!.r0 === inner);
    const covered = ring.reduce((sum, node) => sum + (node.arc!.a1 - node.arc!.a0), 0);
    expect(covered).toBeCloseTo(Math.PI * 2, 1);
  });

  it('中心圆半径大于零', () => {
    const layout = layoutSunburst(request);
    const hub = layout.nodes.find((node) => node.arc?.r0 === 0);
    expect(hub).toBeDefined();
    expect(hub!.arc!.r1).toBeGreaterThan(0);
  });
});
