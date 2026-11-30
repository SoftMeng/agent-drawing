import { describe, expect, it } from 'vitest';
import {
  densityFactor,
  heightFor,
  isEmphasized,
  mergeLayout,
  widthFor,
} from '../../src/core/layout/resolve.js';
import { distributeRows } from '../../src/core/layout/distribute.js';
import type { LayoutSpec } from '../../src/core/layout/types.js';

describe('mergeLayout', () => {
  it('覆盖方同键优先', () => {
    const base: LayoutSpec = { density: 'spacious', direction: 'vertical', emphasis: ['a'] };
    const override: LayoutSpec = { density: 'compact', emphasis: ['b'] };
    expect(mergeLayout(base, override)).toEqual({
      density: 'compact',
      direction: 'vertical',
      emphasis: ['b'],
      nodeSizes: undefined,
    });
  });

  it('任一侧缺省时保留另一侧', () => {
    const base: LayoutSpec = { density: 'compact' };
    expect(mergeLayout(base, undefined)).toEqual(base);
    expect(mergeLayout(undefined, base)).toEqual(base);
    expect(mergeLayout(undefined, undefined)).toBeUndefined();
  });
});

describe('densityFactor', () => {
  it('缺省 balanced 系数为 1', () => {
    expect(densityFactor(undefined)).toBe(1);
    expect(densityFactor({})).toBe(1);
    expect(densityFactor({ density: 'balanced' })).toBe(1);
  });

  it('档位单调：compact < balanced < spacious', () => {
    expect(densityFactor({ density: 'compact' })).toBeLessThan(1);
    expect(densityFactor({ density: 'spacious' })).toBeGreaterThan(1);
  });
});

describe('isEmphasized', () => {
  it('命中的 id 为真', () => {
    expect(isEmphasized({ emphasis: ['a', 'b'] }, 'b')).toBe(true);
  });

  it('未命中或缺省为假', () => {
    expect(isEmphasized({ emphasis: ['a'] }, 'z')).toBe(false);
    expect(isEmphasized(undefined, 'a')).toBe(false);
  });
});

describe('widthFor / heightFor', () => {
  it('缺省 normal 不改变基准尺寸', () => {
    expect(widthFor(undefined, 'a', 200)).toBe(200);
    expect(heightFor(undefined, 'a', 100)).toBe(100);
  });

  it('档位改变尺寸', () => {
    expect(widthFor({ nodeSizes: [{ id: 'a', width: 'wide' }] }, 'a', 200)).toBeGreaterThan(200);
    expect(widthFor({ nodeSizes: [{ id: 'a', width: 'narrow' }] }, 'a', 200)).toBeLessThan(200);
    expect(heightFor({ nodeSizes: [{ id: 'a', height: 'tall' }] }, 'a', 100)).toBeGreaterThan(100);
    expect(heightFor({ nodeSizes: [{ id: 'a', height: 'short' }] }, 'a', 100)).toBeLessThan(100);
  });

  it('未知 id 走 normal 档', () => {
    expect(widthFor({ nodeSizes: [{ id: 'a', width: 'wide' }] }, 'z', 200)).toBe(200);
  });

  it('按上下限夹取', () => {
    const hints: LayoutSpec = { nodeSizes: [{ id: 'a', width: 'wide' }] };
    expect(widthFor(hints, 'a', 200, { max: 220 })).toBe(220);
    expect(widthFor(hints, 'a', 200, { min: 260 })).toBe(260);
  });
});

describe('distributeRows', () => {
  it('按行均衡分配', () => {
    expect(distributeRows(5, 4)).toEqual([3, 2]);
    expect(distributeRows(7, 4)).toEqual([4, 3]);
    expect(distributeRows(9, 4)).toEqual([3, 3, 3]);
    expect(distributeRows(12, 4)).toEqual([4, 4, 4]);
  });

  it('单条目与恰好占满一行', () => {
    expect(distributeRows(1, 4)).toEqual([1]);
    expect(distributeRows(4, 4)).toEqual([4]);
  });

  it('空输入返回空数组', () => {
    expect(distributeRows(0, 4)).toEqual([]);
    expect(distributeRows(5, 0)).toEqual([]);
  });

  it('各行数量差不超过 1 且总数守恒', () => {
    for (let count = 1; count <= 24; count += 1) {
      const rows = distributeRows(count, 4);
      expect(Math.max(...rows) - Math.min(...rows)).toBeLessThanOrEqual(1);
      expect(rows.reduce((sum, value) => sum + value, 0)).toBe(count);
    }
  });
});
