import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ERROR_KINDS, AppError } from '../../src/core/errors.js';

const srcDir = join(process.cwd(), 'src');

/** 递归收集 src 下的 .ts 文件。 */
function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return entry.name.endsWith('.ts') ? [path] : [];
  });
}

/** 全仓出现过的错误码。 */
function usedCodes(): Set<string> {
  const codes = new Set<string>();
  const pattern = /(?:AppError|fail)\(\s*'([A-Z_]+)'/g;
  for (const file of sourceFiles(srcDir)) {
    const source = readFileSync(file, 'utf8');
    for (const match of source.matchAll(pattern)) codes.add(match[1]!);
  }
  return codes;
}

describe('错误分类', () => {
  it('全仓用到的错误码都登记了分类', () => {
    const unregistered = [...usedCodes()].filter((code) => !(code in ERROR_KINDS));
    expect(unregistered).toEqual([]);
  });

  it('分类表里没有用错的错误码', () => {
    const unused = Object.keys(ERROR_KINDS).filter((code) => !usedCodes().has(code));
    expect(unused).toEqual([]);
  });

  it('AppError 按码表给出分类', () => {
    expect(new AppError('EMPTY_DATA', 'x').kind).toBe('data');
    expect(new AppError('INVALID_HIERARCHY', 'x').kind).toBe('layout');
  });

  it('未登记的码归为数据问题', () => {
    expect(new AppError('SOMETHING_NEW', 'x').kind).toBe('data');
  });
});
