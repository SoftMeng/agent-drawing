import { describe, expect, it } from 'vitest';
import { resolveDiagramType, inferDiagramType } from '../../src/core/render-options.js';

describe('resolveDiagramType', () => {
  it('接受规范类型名（大小写不敏感）', () => {
    expect(resolveDiagramType('Process')).toBe('Process');
    expect(resolveDiagramType('architecture')).toBe('Architecture');
  });

  it('接受口语别名', () => {
    expect(resolveDiagramType('flowchart')).toBe('Universal');
    expect(resolveDiagramType('chart')).toBe('Bar');
  });

  it('接受目录里的中文名称', () => {
    expect(resolveDiagramType('架构图')).toBe('Architecture');
    expect(resolveDiagramType('矩形树图')).toBe('Treemap');
    expect(resolveDiagramType('旭日图')).toBe('Sunburst');
  });

  it('接受带修饰的写法', () => {
    expect(resolveDiagramType('系统架构图')).toBe('Architecture');
    expect(resolveDiagramType('ArchitectureDiagram')).toBe('Architecture');
    expect(resolveDiagramType('架构')).toBe('Architecture');
  });

  it('未知名称返回 undefined', () => {
    expect(resolveDiagramType('不存在的类型')).toBeUndefined();
    expect(resolveDiagramType(undefined)).toBeUndefined();
  });
});

describe('inferDiagramType', () => {
  it('按数据形态反推', () => {
    expect(inferDiagramType({ tableData: { headers: ['a'] } })).toBe('Table');
    expect(inferDiagramType({ graphData: { nodes: [{}] } })).toBe('Universal');
    expect(inferDiagramType({ archData: { zones: [{}] } })).toBe('Architecture');
    expect(inferDiagramType({ items: [{ value: 1 }] })).toBe('Bar');
    expect(inferDiagramType({ items: [{ label: 'a', parentId: 'x' }] })).toBe('OrgChart');
  });
});
