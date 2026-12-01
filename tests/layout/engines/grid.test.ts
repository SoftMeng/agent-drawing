import { describe, expect, it } from 'vitest';
import { layoutGrid } from '../../../src/core/layout/engines/grid.js';
import { zoneColumns } from '../../../src/core/layout/engines/grid-plan.js';
import type { GridRequest } from '../../../src/core/layout/engines/grid-types.js';
import { spacingFor } from '../../../src/core/layout/spacing.js';

const item = (id: string, label: string) => ({ id, label, minWidth: 90, minHeight: 24 });

const request: GridRequest = {
  zones: [
    {
      id: 'z1',
      label: '入口',
      groups: [{ id: 'g1', label: '', items: [item('a', '用户'), item('b', '界面')] }],
    },
    {
      id: 'z2',
      label: '核心',
      groups: [
        {
          id: 'g2',
          label: '感知',
          items: [item('c', '解析'), item('d', '识别'), item('e', '理解'), item('f', '抽取')],
        },
        { id: 'g3', label: '决策', items: [item('g', '目标'), item('h', '分解')] },
      ],
    },
  ],
  bands: [{ id: 'b1', label: '底座', items: [item('i', '模型'), item('j', '存储')] }],
  edges: [{ id: 'e1', from: 'b', to: 'c', label: '输入' }],
  area: { x: 0, y: 0, width: 1000, height: 600 },
  spacing: spacingFor(undefined),
};

describe('grid 引擎', () => {
  it('分区从左到右并列', () => {
    const layout = layoutGrid(request);
    const zones = layout.groups.filter((group) => group.id.startsWith('z'));
    expect(zones).toHaveLength(2);
    expect(zones[1]!.box.x).toBeGreaterThan(zones[0]!.box.x + zones[0]!.box.width - 1);
  });

  it('分组在分区内纵向堆叠', () => {
    const layout = layoutGrid(request);
    const groups = layout.groups.filter((group) => group.id.startsWith('g'));
    const g2 = groups.find((group) => group.id === 'g2')!;
    const g3 = groups.find((group) => group.id === 'g3')!;
    expect(g3.box.y).toBeGreaterThan(g2.box.y + g2.box.height - 1);
  });

  it('通栏在分区之下并横跨整幅', () => {
    const layout = layoutGrid(request);
    const band = layout.groups.find((group) => group.id === 'b1')!;
    const zone = layout.groups.find((group) => group.id === 'z2')!;
    expect(band.box.y).toBeGreaterThan(zone.box.y + zone.box.height - 1);
    expect(band.box.width).toBeCloseTo(layout.width, 0);
  });

  it('分区里的分组可按列数排成网格', () => {
    const layout = layoutGrid({
      ...request,
      zones: [
        {
          id: 'z1',
          label: '核心',
          columns: 2,
          groups: [
            { id: 'g1', label: 'A', items: [item('a', 'a1')] },
            { id: 'g2', label: 'B', items: [item('b', 'b1')] },
            { id: 'g3', label: 'C', items: [item('c', 'c1')] },
            { id: 'g4', label: 'D', items: [item('d', 'd1')] },
          ],
        },
      ],
      bands: [],
    });
    const groups = layout.groups.filter((group) => group.id.startsWith('g'));
    const top = groups.filter((group) => group.box.y === Math.min(...groups.map((g) => g.box.y)));
    expect(top).toHaveLength(2);
    expect(top[1]!.box.x).toBeGreaterThan(top[0]!.box.x + top[0]!.box.width - 1);
  });

  it('分组列数按数量推断：一两个堆叠，三个以上排网格', () => {
    expect(zoneColumns(1)).toBe(1);
    expect(zoneColumns(2)).toBe(1);
    expect(zoneColumns(4)).toBe(2);
    expect(zoneColumns(9)).toBe(3);
  });

  it('高度放不下时提升最高分区的分组为矩阵，其余分区保持清单', () => {
    const tall = (id: string, label: string) => ({ id, label, minWidth: 90, minHeight: 48 });
    const many = (prefix: string, count: number) => ({
      id: prefix,
      label: `${prefix}组`,
      items: Array.from({ length: count }, (_, i) => tall(`${prefix}-${i}`, `条目${i}`)),
    });
    const layout = layoutGrid({
      ...request,
      zones: [
        { id: 'z1', label: '侧区', groups: [many('a', 4)] },
        { id: 'z2', label: '主区', groups: [many('b', 4), many('c', 4), many('d', 4), many('e', 4)] },
      ],
      bands: [],
    });
    // 主区被提升成 2 列矩阵，侧区仍是纵向清单
    const sideXs = new Set(layout.nodes.filter((node) => node.id.startsWith('a-')).map((node) => node.box.x));
    expect(sideXs.size).toBe(1);
    const mainXs = new Set(layout.nodes.filter((node) => node.id.startsWith('b-')).map((node) => node.box.x));
    expect(mainXs.size).toBe(2);
  });

  it('条目互不重叠', () => {
    const layout = layoutGrid(request);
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

  it('条目落在内容区内', () => {
    const layout = layoutGrid(request);
    for (const node of layout.nodes) {
      expect(node.box.x).toBeGreaterThanOrEqual(-1);
      expect(node.box.y).toBeGreaterThanOrEqual(-1);
      expect(node.box.x + node.box.width).toBeLessThanOrEqual(request.area.width + 1);
      expect(node.box.y + node.box.height).toBeLessThanOrEqual(request.area.height + 1);
    }
  });

  it('边连接两端的卡片边界', () => {
    const layout = layoutGrid(request);
    const edge = layout.edges.find((item) => item.id === 'e1')!;
    const from = layout.nodes.find((node) => node.id === 'b')!.box;
    const to = layout.nodes.find((node) => node.id === 'c')!.box;
    expect(edge.points.length).toBeGreaterThanOrEqual(2);
    expect(edge.points[0]!.x).toBeGreaterThanOrEqual(from.x - 0.5);
    expect(edge.points[0]!.x).toBeLessThanOrEqual(from.x + from.width + 0.5);
    const last = edge.points[edge.points.length - 1]!;
    expect(last.x).toBeGreaterThanOrEqual(to.x - 0.5);
    expect(last.x).toBeLessThanOrEqual(to.x + to.width + 0.5);
  });

  it('跨行走线全正交：相邻折线段共享一维坐标', () => {
    const layout = layoutGrid({
      ...request,
      zones: [
        {
          id: 'z1',
          label: '',
          groups: [{ id: 'g1', label: '', items: [item('a', '甲')] }],
        },
        {
          id: 'z2',
          label: '',
          groups: [{ id: 'g2', label: '乙组', items: [item('c', '丙')] }],
        },
      ],
      bands: [],
      edges: [{ id: 'e1', from: 'a', to: 'c' }],
    });
    const edge = layout.edges[0]!;
    expect(edge.points.length).toBeGreaterThan(2);
    for (let i = 1; i < edge.points.length; i += 1) {
      const a = edge.points[i - 1]!;
      const b = edge.points[i]!;
      expect(a.x === b.x || a.y === b.y, `段 ${i - 1}-${i} 是斜线`).toBe(true);
    }
  });

  it('走线绕行时不穿过其它卡片', () => {
    const layout = layoutGrid({
      ...request,
      zones: [
        {
          id: 'z1',
          label: '',
          groups: [
            { id: 'g1', label: '', items: [item('a', '甲'), item('b', '乙')] },
            { id: 'g2', label: '', items: [item('c', '丙')] },
          ],
        },
        {
          id: 'z2',
          label: '',
          groups: [{ id: 'g3', label: '', items: [item('d', '丁')] }],
        },
      ],
      bands: [{ id: 'b1', label: '', items: [item('e', '戊')] }],
      edges: [{ id: 'e1', from: 'a', to: 'd' }],
    });

    const boxes = new Map(layout.nodes.map((node) => [node.id, node.box]));
    for (const edge of layout.edges) {
      for (let i = 1; i < edge.points.length; i += 1) {
        const start = edge.points[i - 1]!;
        const end = edge.points[i]!;
        for (const [id, box] of boxes) {
          if (id === edge.from || id === edge.to) continue;
          for (let step = 0; step <= 40; step += 1) {
            const t = step / 40;
            const x = start.x + (end.x - start.x) * t;
            const y = start.y + (end.y - start.y) * t;
            const inside =
              x > box.x + 1 && x < box.x + box.width - 1 && y > box.y + 1 && y < box.y + box.height - 1;
            expect(inside, `边 ${edge.from}->${edge.to} 穿过卡片 ${id}`).toBe(false);
          }
        }
      }
    }
  });

  it('卡片被文字下限顶宽时整幅等比缩小，仍不越界', () => {
    const layout = layoutGrid({
      ...request,
      area: { x: 0, y: 0, width: 420, height: 240 },
    });
    expect(layout.width).toBeLessThanOrEqual(420);
    expect(layout.height).toBeLessThanOrEqual(240);
  });

  it('同输入同输出', () => {
    expect(JSON.stringify(layoutGrid(request))).toBe(JSON.stringify(layoutGrid(request)));
  });
});
