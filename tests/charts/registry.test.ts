import { readFile, readdir } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import {
  CHART_CATALOG,
  CHART_DEFINITIONS,
  CHARTS,
  DIAGRAM_TYPES,
  dataShapeOf,
} from '../../src/core/charts/registry.js';

describe('图表类型注册表', () => {
  it('类型唯一', () => {
    expect(new Set(DIAGRAM_TYPES).size).toBe(DIAGRAM_TYPES.length);
  });

  it('类型清单由定义派生且顺序一致', () => {
    expect(DIAGRAM_TYPES).toEqual(CHART_DEFINITIONS.map((definition) => definition.type));
  });

  it('每个类型都有渲染器', () => {
    for (const type of DIAGRAM_TYPES) {
      expect(typeof CHARTS[type]).toBe('function');
    }
  });

  it('元数据齐备', () => {
    for (const definition of CHART_DEFINITIONS) {
      expect(definition.name.trim()).not.toBe('');
      expect(definition.use.trim()).not.toBe('');
      expect(definition.fields.trim()).not.toBe('');
      expect(['items', 'table', 'graph', 'arch']).toContain(definition.dataShape);
    }
  });

  it('目录与定义一致', () => {
    expect(CHART_CATALOG).toHaveLength(CHART_DEFINITIONS.length);
    for (const entry of CHART_CATALOG) {
      const definition = CHART_DEFINITIONS.find((item) => item.type === entry.type);
      expect(definition).toBeDefined();
      expect(entry.name).toBe(definition!.name);
      expect(entry.use).toBe(definition!.use);
      expect(entry.fields).toBe(definition!.fields);
      expect(entry.dataShape).toBe(definition!.dataShape);
      expect(dataShapeOf(entry.type)).toBe(entry.dataShape);
    }
  });
});

describe('图表原语使用约束', () => {
  it('图表目录内不直接绘制图元，只用原语层', async () => {
    const dir = new URL('../../src/core/charts/', import.meta.url);
    const names = (await readdir(dir)).filter((name) => name.endsWith('.ts'));
    const offenders: string[] = [];

    for (const name of names) {
      const source = await readFile(new URL(name, dir), 'utf8');
      for (const primitive of ["el('circle'", "el('rect'", "el('path'", 'el("circle"', 'el("rect"', 'el("path"']) {
        if (source.includes(primitive)) offenders.push(`${name}: ${primitive}`);
      }
    }

    expect(offenders).toEqual([]);
  });
});
