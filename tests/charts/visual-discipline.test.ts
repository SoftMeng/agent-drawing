import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const chartsDir = join(process.cwd(), 'src/core/charts');

/** 递归收集 charts/ 下的 .ts 文件。 */
function chartFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return chartFiles(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

const files = chartFiles(chartsDir);

describe('视觉纪律', () => {
  it('charts/ 里没有裸色值', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const [index, line] of source.split('\n').entries()) {
        if (/#[0-9a-fA-F]{3,8}\b/.test(line)) {
          offenders.push(`${file.replace(`${process.cwd()}/`, '')}:${index + 1} ${line.trim()}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('可读文字只有一个入口：ctx.ink', () => {
    const offenders: string[] = [];
    for (const file of files) {
      if (file.endsWith('context.ts')) continue;
      const source = readFileSync(file, 'utf8');
      if (source.includes('readableText(')) offenders.push(file.replace(`${process.cwd()}/`, ''));
    }
    expect(offenders).toEqual([]);
  });

  it('中性深字只有一份', async () => {
    const { INK } = await import('../../src/core/theme/ink.js');
    const { DIAGRAM } = await import('../../src/core/theme/diagram.js');
    const { familyOf } = await import('../../src/core/theme/family.js');
    expect(DIAGRAM.cardInk).toBe(INK);
    expect(familyOf('#FEF08A').ink).toBe(INK);
  });

  it('单图数据色不超过色板长度', async () => {
    const { PALETTES } = await import('../../src/core/theme/palettes.js');
    for (const palette of PALETTES) {
      expect(palette.length).toBeLessThanOrEqual(6);
    }
  });
});
