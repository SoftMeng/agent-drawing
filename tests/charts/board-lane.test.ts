import { describe, expect, it } from 'vitest';
import { renderLane, renderBoardCards } from '../../src/core/charts/board-kit.js';
import { FONT_PAIRS } from '../../src/core/theme/fonts.js';
import { familyOf } from '../../src/core/theme/family.js';
import { DIAGRAM } from '../../src/core/theme/diagram.js';

const font = FONT_PAIRS[0]!;
const group = {
  id: 'todo',
  label: '待办',
  box: { x: 0, y: 0, width: 280, height: 600 },
  labelPoint: { x: 12, y: 22 },
  headerHeight: 36,
  childIds: ['a', 'b'],
};
const style = {
  font,
  handDrawn: false,
  seed: 1,
  color: '#5b7cfa',
  orientation: 'column',
} as const;

describe('车道渲染', () => {
  it('tint 变体：同色系浅底面板 + 饱和标题带（泳道语言）', () => {
    const svg = renderLane(group, style);
    const family = familyOf(style.color);
    expect(svg).toContain(`fill="${family.fill}"`);
    expect(svg).toContain(`fill="${family.accent}"`);
    expect(svg).toContain(`fill="${DIAGRAM.markInk}"`);
  });

  it('neutral 变体：中性面板 + 色点 + 计数徽标，无同色系底与色带', () => {
    const svg = renderLane(group, { ...style, variant: 'neutral' });
    const family = familyOf(style.color);
    expect(svg).toContain(`fill="${DIAGRAM.groupFill}"`);
    expect(svg).toContain(`fill="${DIAGRAM.emptyCell}"`);
    // 色相只出现在色点上，恰好一次
    expect(svg.split(family.accent).length - 1).toBe(1);
    expect(svg).not.toContain(`fill="${family.fill}"`);
  });

  it('手绘主题只有浮层标题，两种变体一致', () => {
    const tint = renderLane(group, { ...style, handDrawn: true });
    const neutral = renderLane(group, { ...style, handDrawn: true, variant: 'neutral' });
    expect(tint).not.toContain(`fill="${familyOf(style.color).accent}"`);
    expect(neutral).not.toContain(`fill="${familyOf(style.color).accent}"`);
    expect(neutral).toContain(DIAGRAM.groupFill);
  });

  it('卡片副文颜色透传', () => {
    const svg = renderBoardCards(
      [{ id: 'a', label: '卡片', description: '说明', box: { x: 0, y: 40, width: 120, height: 60 }, color: style.color }],
      { font, fontSize: 14, handDrawn: false, seed: 1, descInk: DIAGRAM.cardDescInk },
    );
    expect(svg).toContain(DIAGRAM.cardDescInk);
  });

  it('卡片色条是可选的：不给 color 就不画色条', () => {
    const box = { x: 0, y: 40, width: 120, height: 60 };
    const base = { font, fontSize: 14, handDrawn: false, seed: 1 };
    expect(renderBoardCards([{ id: 'a', label: '卡片', box, color: style.color }], base)).toContain(style.color);
    expect(renderBoardCards([{ id: 'a', label: '卡片', box }], base)).not.toContain(style.color);
  });
});
