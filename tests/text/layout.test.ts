import { describe, expect, it } from 'vitest';
import { fitText, truncateText, wrapText } from '../../src/core/text/layout.js';
import { measureEm, measureText } from '../../src/core/text/metrics.js';

describe('wrapText', () => {
  it('短文本不折行', () => {
    expect(wrapText('hello', 200, 20)).toEqual(['hello']);
  });

  it('按词折行且不溢出', () => {
    const lines = wrapText('the quick brown fox jumps over the lazy dog', 120, 20);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(measureEm(line) * 20).toBeLessThanOrEqual(120);
    }
  });

  it('CJK 可在任意字符间断行', () => {
    const lines = wrapText('产品开发生命周期设计', 60, 20);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join('')).toContain('产品');
  });

  it('超长单词强制切分', () => {
    const lines = wrapText('supercalifragilisticexpialidocious', 80, 20);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(measureEm(line) * 20).toBeLessThanOrEqual(80);
    }
  });

  it('遵守 maxLines', () => {
    expect(wrapText('a b c d e f g h i j', 40, 20, 2)).toHaveLength(2);
  });

  it('保留原始换行', () => {
    expect(wrapText('a\nb', 200, 20)).toEqual(['a', 'b']);
  });
});

describe('truncateText', () => {
  it('宽度足够时原样返回', () => {
    expect(truncateText('short', 200, 20)).toBe('short');
  });

  it('超宽时截断并补省略号', () => {
    const result = truncateText('a very long label indeed', 60, 20);
    expect(result.endsWith('…')).toBe(true);
    expect(measureEm(result) * 20).toBeLessThanOrEqual(60);
  });
});

describe('fitText', () => {
  it('truncate 行为下保持单行', () => {
    const fit = fitText('a'.repeat(50), { maxWidth: 100, fontSize: 20, behavior: 'truncate' });
    expect(fit.lines).toHaveLength(1);
    expect(fit.fontSize).toBe(20);
  });

  it('shrink 行为下降低字号直到放得下', () => {
    const fit = fitText('a'.repeat(50), {
      maxWidth: 100,
      fontSize: 24,
      minFontSize: 10,
      behavior: 'shrink',
      maxHeight: 30,
    });
    expect(fit.fontSize).toBeLessThan(24);
  });

  it('wrap 行为下多行且不超过 maxLines', () => {
    const fit = fitText('alpha beta gamma delta epsilon', {
      maxWidth: 80,
      fontSize: 16,
      behavior: 'wrap',
      maxLines: 2,
    });
    expect(fit.lines.length).toBeLessThanOrEqual(2);
  });
});

describe('wrapText 行宽', () => {
  it('词前空格计入行宽：超限就折行，不超限的单行宽度不超过 maxWidth', () => {
    // 「命令行 / API」在 79px / 14px 下折两行；折行判定必须算上词前空格
    const lines = wrapText('命令行 / API', 79, 14, 2);
    expect(lines.length).toBe(2);
    for (const line of lines) {
      expect(measureText(line, 14)).toBeLessThanOrEqual(79);
    }
  });
});
