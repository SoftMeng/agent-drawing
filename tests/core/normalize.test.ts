import { describe, expect, it } from 'vitest';
import { normalizeData, normalizeDetailed } from '../../src/core/normalize.js';
import { repairData } from '../../src/core/repair.js';
import { deriveStructure } from '../../src/core/derive.js';
import { AppError } from '../../src/core/errors.js';
import type { DiagramData } from '../../src/core/types.js';

const items = (list: DiagramData['items']): DiagramData => ({ title: 'x', items: list });

describe('修复层：只改字段', () => {
  it('不改合法数据的语义', () => {
    const data = items([{ id: 'a', label: '构思', description: '梳理场景' }]);
    const { data: fixed } = repairData(data);
    expect(fixed.items[0]).toEqual({ id: 'a', label: '构思', description: '梳理场景' });
  });

  it('不删条目', () => {
    const { data: fixed } = repairData(items([{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]));
    expect(fixed.items).toHaveLength(2);
  });

  it('不改结构：tableData 与 items 同时存在时以 tableData 为准', () => {
    const data: DiagramData = {
      title: 'x',
      items: [{ id: 'a', label: 'A', group: '维度' }],
      tableData: { headers: ['项目'], rows: [['原样']] },
    };
    const { data: fixed } = repairData(data);
    expect(fixed.tableData).toBe(data.tableData);
    expect(fixed.tableData?.rows[0]?.[0]).toBe('原样');
  });

  it('补 id', () => {
    const { data: fixed, repairs } = repairData(items([{ id: '', label: 'A' }]));
    expect(fixed.items[0]?.id).toBe('item-0');
    expect(repairs.idsAssigned).toBe(1);
  });

  it('trim id', () => {
    const { data: fixed, repairs } = repairData(items([{ id: '  a  ', label: 'A' }]));
    expect(fixed.items[0]?.id).toBe('a');
    expect(repairs.idsTrimmed).toBe(1);
  });

  it('空标题兜底', () => {
    const { data: fixed, repairs } = repairData({ title: '   ', items: [{ id: 'a', label: 'A' }] });
    expect(fixed.title).toBe('Untitled');
    expect(repairs.titleDefaulted).toBe(true);
  });

  it('超长文本截断到上限并补省略号', () => {
    const { data: fixed, repairs } = repairData(items([{ id: 'a', label: 'L'.repeat(200) }]));
    expect(fixed.items[0]?.label).toHaveLength(80);
    expect(fixed.items[0]?.label.endsWith('…')).toBe(true);
    expect(repairs.labelsTruncated).toBe(1);
  });

  it('恰好等于上限的文本不动', () => {
    const { data: fixed, repairs } = repairData(items([{ id: 'a', label: 'L'.repeat(80) }]));
    expect(fixed.items[0]?.label).toHaveLength(80);
    expect(fixed.items[0]?.label.endsWith('…')).toBe(false);
    expect(repairs.labelsTruncated).toBe(0);
  });

  it('重名 id 不改，只报', () => {
    const { data: fixed, repairs } = repairData(
      items([{ id: 'a', label: 'A' }, { id: 'a', label: 'B' }]),
    );
    expect(fixed.items[1]?.id).toBe('a');
    expect(repairs.duplicateIds).toBe(1);
  });
});

describe('结构层：只补结构', () => {
  it('table 缺 tableData 时从 items 兜底', () => {
    const { data: derived } = deriveStructure(items([{ id: 'a', label: '性能', group: '维度' }]), 'Table');
    expect(derived.tableData?.headers.length).toBeGreaterThan(0);
  });

  it('graph 缺 graphData 时从 items 兜底', () => {
    const { data: derived } = deriveStructure(items([{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]), 'Universal');
    expect(derived.graphData?.nodes).toHaveLength(2);
    expect(derived.graphData?.edges).toHaveLength(1);
  });

  it('arch 缺 archData 时从 items 兜底', () => {
    const { data: derived } = deriveStructure(items([{ id: 'a', label: 'A' }]), 'Architecture');
    expect(derived.archData?.zones).toHaveLength(1);
  });

  it('悬空边被丢弃并计数，不造幽灵节点', () => {
    const data: DiagramData = {
      title: 'x',
      items: [],
      graphData: {
        nodes: [{ id: 'a', label: 'A' }],
        edges: [{ from: 'a', to: 'b' }],
      },
    };
    const { data: derived, repairs } = deriveStructure(data, 'Universal');
    expect(derived.graphData?.edges).toHaveLength(0);
    expect(repairs.danglingEdges).toBe(1);
  });

  it('结构层不动 items', () => {
    const data = items([{ id: '', label: 'A' }]);
    const { data: derived } = deriveStructure(data, 'Process');
    expect(derived.items[0]?.id).toBe('');
  });
});

describe('normalize：两层串联', () => {
  it('字段修复与结构兜底都生效', () => {
    const result = normalizeDetailed(items([{ id: '', label: '性能', group: '维度' }]), 'Table');
    expect(result.data.items[0]?.id).toBe('item-0');
    expect(result.data.tableData?.rows.length).toBe(1);
    expect(result.repairs.idsAssigned).toBe(1);
  });

  it('计数与实际改动一致', () => {
    const result = normalizeDetailed(
      items([
        { id: '', label: 'L'.repeat(200) },
        { id: 'a', label: 'B' },
        { id: 'a', label: 'C' },
      ]),
      'Process',
    );
    expect(result.repairs.idsAssigned).toBe(1);
    expect(result.repairs.labelsTruncated).toBe(1);
    expect(result.repairs.duplicateIds).toBe(1);
  });

  it('幂等：修过一次的数据再修一次不再变', () => {
    const once = normalizeData(items([{ id: '', label: 'L'.repeat(200) }]), 'Process');
    const twice = normalizeData(once, 'Process');
    expect(twice).toEqual(once);
  });
});

describe('失败分类', () => {
  it('空数据是数据不可用', () => {
    try {
      normalizeData(items([]), 'Process');
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).kind).toBe('data');
    }
  });

  it('table 空数据是数据不可用', () => {
    expect(() => normalizeData(items([]), 'Table')).toThrow(AppError);
    try {
      normalizeData(items([]), 'Table');
    } catch (error) {
      expect((error as AppError).kind).toBe('data');
    }
  });
});
