import { describe, expect, it } from 'vitest';
import { renderTextBlock, splitRuns } from '../../src/core/text/render.js';
import { hashSeed, Rng } from '../../src/core/util/rng.js';

describe('splitRuns', () => {
  it('按脚本切分', () => {
    expect(splitRuns('abc中def')).toEqual([
      { text: 'abc', cjk: false },
      { text: '中', cjk: true },
      { text: 'def', cjk: false },
    ]);
  });

  it('空串返回空数组', () => {
    expect(splitRuns('')).toEqual([]);
  });
});

describe('renderTextBlock', () => {
  const base = {
    x: 100,
    y: 50,
    fontSize: 20,
    fontFamily: '"Inter",sans-serif',
    fontFamilyCjk: '"PingFang SC",sans-serif',
    fill: '#000000',
  };

  it('每行输出一个 text 元素', () => {
    const svg = renderTextBlock({ ...base, lines: ['one', 'two'] });
    expect(svg.match(/<text /g)).toHaveLength(2);
  });

  it('中英混排输出两个 tspan', () => {
    const svg = renderTextBlock({ ...base, lines: ['ab中'] });
    expect(svg.match(/<tspan /g)).toHaveLength(2);
  });

  it('转义 XML 特殊字符', () => {
    const svg = renderTextBlock({ ...base, lines: ['a & b < c'] });
    expect(svg).toContain('&amp;');
    expect(svg).toContain('&lt;');
  });

  it('不产生重复属性', () => {
    const svg = renderTextBlock({ ...base, lines: ['x'] });
    expect(svg.match(/ y="/g)).toHaveLength(1);
  });
});

describe('Rng', () => {
  it('同种子结果一致', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    expect(a.next()).toBe(b.next());
  });

  it('不同种子结果不同', () => {
    expect(new Rng(1).next()).not.toBe(new Rng(2).next());
  });

  it('输出落在 [0,1)', () => {
    const rng = new Rng(7);
    for (let i = 0; i < 100; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('hashSeed', () => {
  it('同输入同种子', () => {
    expect(hashSeed('abc')).toBe(hashSeed('abc'));
  });

  it('不同输入不同种子', () => {
    expect(hashSeed('abc')).not.toBe(hashSeed('abd'));
  });
});
