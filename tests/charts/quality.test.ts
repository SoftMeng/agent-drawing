import { describe, expect, it } from 'vitest';
import { readableText, relativeLuminance } from '../../src/core/util/color.js';
import { DIAGRAM } from '../../src/core/theme/diagram.js';
import { fitRingWidth } from '../../src/core/layout/ring.js';

describe('readableText', () => {
  it('深填充返回白色', () => {
    expect(readableText('#334155', '#2563eb', DIAGRAM.markInk)).toBe('#ffffff');
    expect(readableText('#475569', '#2563eb', DIAGRAM.markInk)).toBe('#ffffff');
    expect(readableText('#64748B', '#2563eb', DIAGRAM.markInk)).toBe('#ffffff');
  });

  it('浅填充返回主题色', () => {
    expect(readableText('#FEF08A', '#2563eb', DIAGRAM.markInk)).toBe('#2563eb');
    expect(readableText('#E2E8F0', '#2563eb', DIAGRAM.markInk)).toBe('#2563eb');
    expect(readableText('#BBF7D0', '#2563eb', DIAGRAM.markInk)).toBe('#2563eb');
  });

  it('非法输入按浅色处理', () => {
    expect(readableText('not-a-color', '#2563eb', DIAGRAM.markInk)).toBe('#2563eb');
  });

  it('亮度单调：深色填充的亮度低于浅色', () => {
    expect(relativeLuminance('#334155')).toBeLessThan(relativeLuminance('#E2E8F0'));
  });
});

describe('fitRingWidth', () => {
  it('半径未超限时保持最大卡片宽度', () => {
    const result = fitRingWidth({ count: 5, gap: 48, minWidth: 104, maxWidth: 196, maxRadius: 285 });
    expect(result.nodeWidth).toBe(196);
    expect(result.radius).toBeCloseTo((196 + 48) / (2 * Math.sin(Math.PI / 5)), 5);
  });

  it('半径超限时收缩卡片宽度', () => {
    const result = fitRingWidth({ count: 8, gap: 48, minWidth: 104, maxWidth: 196, maxRadius: 285 });
    expect(result.radius).toBe(285);
    expect(result.nodeWidth).toBeLessThan(196);
    expect(result.nodeWidth).toBeGreaterThanOrEqual(104);
  });
});
