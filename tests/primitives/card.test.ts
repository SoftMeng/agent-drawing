import { describe, expect, it } from 'vitest';
import { renderCard } from '../../src/core/primitives/card.js';
import { FONT_PAIRS } from '../../src/core/theme/fonts.js';
import { DIAGRAM } from '../../src/core/theme/diagram.js';

const font = FONT_PAIRS[0]!;

/** 取出卡片里所有 y 坐标（按出现顺序：标题行、副文行）。 */
function ys(svg: string): number[] {
  return [...svg.matchAll(/\sy="([-\d.]+)"/g)].map((match) => Number(match[1]));
}

function card(options: Partial<Parameters<typeof renderCard>[0]> = {}): string {
  return renderCard({
    x: 0,
    y: 0,
    width: 240,
    height: 96,
    label: '卡片标题',
    description: '卡片说明',
    font,
    fontSize: 14,
    fill: DIAGRAM.cardFill,
    stroke: DIAGRAM.cardStroke,
    ink: DIAGRAM.cardInk,
    handDrawn: false,
    seed: 1,
    ...options,
  });
}

describe('信息卡片', () => {
  it('副文字号不低于读得清下限', () => {
    expect(card()).toContain('font-size="11"');
    expect(card({ fontSize: 16 })).toContain('font-size="11.52"');
  });

  it('顶对齐把文字块贴上缘，居中保持缺省', () => {
    const top = ys(card({ align: 'top' }));
    const center = ys(card());
    expect(top[0]).toBeLessThan(center[0]!);
  });

  it('副文基线跟随标题行盒', () => {
    const [titleY, descY] = ys(card());
    expect(descY! - titleY!).toBeCloseTo(14 * 1.2 + 11 * 0.82 - 14 * 0.82, 1);
  });

  it('主文字重可调，缺省 500', () => {
    expect(card()).toContain('font-weight="500"');
    expect(card({ labelWeight: 600 })).toContain('font-weight="600"');
  });
});
