import { describe, expect, it } from 'vitest';
import { SYSTEM_PROMPT } from '../../src/core/ai/extract.js';
import { CHART_CATALOG, DIAGRAM_TYPES } from '../../src/core/charts/registry.js';
import { DATA_SHAPE_LABEL } from '../../src/core/charts/definition.js';
import { DENSITIES, DIRECTIONS, HEIGHT_CLASSES, LAYOUT_VOCABULARY, SIZE_CLASSES } from '../../src/core/layout/vocabulary.js';

describe('AI 提示词', () => {
  it('类型表由图表目录生成', () => {
    for (const entry of CHART_CATALOG) {
      expect(SYSTEM_PROMPT).toContain(
        `| ${entry.type} | ${entry.name} | ${DATA_SHAPE_LABEL[entry.dataShape]} | ${entry.use} | ${entry.fields} |`,
      );
    }
  });

  it('覆盖全部图表类型', () => {
    for (const type of DIAGRAM_TYPES) {
      expect(SYSTEM_PROMPT).toContain(type);
    }
  });

  it('包含布局词表', () => {
    for (const entry of LAYOUT_VOCABULARY) {
      expect(SYSTEM_PROMPT).toContain(entry.key);
      expect(SYSTEM_PROMPT).toContain(entry.values);
    }
  });

  it('列出全部档位取值', () => {
    for (const value of [...DENSITIES, ...DIRECTIONS, ...SIZE_CLASSES, ...HEIGHT_CLASSES]) {
      expect(SYSTEM_PROMPT).toContain(value);
    }
  });

  it('禁止输出像素坐标', () => {
    expect(SYSTEM_PROMPT).toContain('不要输出任何像素坐标');
  });
});
