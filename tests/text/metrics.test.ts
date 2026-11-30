import { describe, expect, it } from 'vitest';
import { charWidth, isCjk, measureEm, measureText } from '../../src/core/text/metrics.js';

describe('isCjk', () => {
  it('识别中日韩字符', () => {
    expect(isCjk('中')).toBe(true);
    expect(isCjk('あ')).toBe(true);
    expect(isCjk('한')).toBe(true);
    expect(isCjk('，')).toBe(true);
  });

  it('拉丁字符不算 CJK', () => {
    expect(isCjk('A')).toBe(false);
    expect(isCjk('z')).toBe(false);
    expect(isCjk('7')).toBe(false);
    expect(isCjk('—')).toBe(false);
  });
});

describe('charWidth', () => {
  it('CJK 全宽等于 1em', () => {
    expect(charWidth('中')).toBe(1);
  });

  it('空格最窄', () => {
    expect(charWidth(' ')).toBeLessThan(charWidth('a'));
  });

  it('大写比小写宽', () => {
    expect(charWidth('W')).toBeGreaterThan(charWidth('i'));
  });
});

describe('measureText', () => {
  it('等于各字符宽度之和', () => {
    expect(measureText('abc', 10)).toBeCloseTo(measureEm('abc') * 10, 5);
  });

  it('中文按全宽计', () => {
    expect(measureText('中文', 20)).toBeCloseTo(40, 5);
  });
});
