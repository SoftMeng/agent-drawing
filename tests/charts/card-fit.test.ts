import { describe, expect, it } from 'vitest';
import { fitCards } from '../../src/core/charts/card-fit.js';

const options = { fontSize: 14, minFontSize: 11, padding: 9, iconWidth: 23 };

describe('卡片排版求解', () => {
  it('标签都放得下时保持目标字号', () => {
    const fit = fitCards(
      [
        { width: 200, height: 48, label: '用户', icon: true },
        { width: 200, height: 48, label: '向量数据库', icon: true },
      ],
      options,
    );
    expect(fit.fontSize).toBe(14);
  });

  it('放不下的标签折两行而不是降全体字号', () => {
    const fit = fitCards(
      [
        { width: 120, height: 56, label: '上下文理解', icon: true },
        { width: 120, height: 56, label: '命令行 / API', icon: true },
      ],
      options,
    );
    // 「上下文理解」一行放得下；「命令行 / API」折两行后高度也够 → 字号不降
    expect(fit.fontSize).toBe(14);
  });

  it('折行后高度仍不够时才逐级降字号到下限', () => {
    const fit = fitCards(
      [
        { width: 106, height: 34, label: '上下文理解', icon: true },
        { width: 106, height: 34, label: '命令行 / API', icon: true },
      ],
      options,
    );
    expect(fit.fontSize).toBeGreaterThanOrEqual(11);
    expect(fit.fontSize).toBeLessThan(14);
  });

  it('没有可用图标时按无图标占位求字号', () => {
    const fit = fitCards([{ width: 90, height: 48, label: '上下文理解', icon: false }], options);
    expect(fit.fontSize).toBeGreaterThanOrEqual(11);
  });
});
