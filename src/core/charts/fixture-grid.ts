import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 赛程网格：轮次为列，场次的对阵卡随列铺开。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const rounds = [...new Set(items.map((item) => item.group?.trim() || '第 1 轮'))];
  const columnWidth = ctx.area.width / rounds.length;
  const headerH = 32;
  const rowsCount = Math.max(...rounds.map((round) => items.filter((item) => (item.group?.trim() || '第 1 轮') === round).length));
  const available = ctx.area.height - headerH;
  const slot = Math.min(150, available / rowsCount);
  const top = ctx.area.y + headerH + (available - slot * rowsCount) / 2;
  const cardHeight = Math.min(62, slot - SPACE.md);
  const parts: string[] = [ctx.title()];

  rounds.forEach((round, index) => {
    const x = ctx.area.x + columnWidth * index;
    const family = familyOf(ctx.color(index % 6));
    const fixtures = items.filter((item) => (item.group?.trim() || '第 1 轮') === round);

    parts.push(
      renderTextBlock({
        lines: [round],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'middle',
        weight: 700,
      }),
    );

    fixtures.forEach((fixture, fixtureIndex) => {
      const y = top + slot * fixtureIndex + (slot - cardHeight) / 2;
      const cardWidth = columnWidth - SPACE.lg * 2;
      parts.push(
        renderCellCard(
          { x: x + SPACE.lg, y, width: cardWidth, height: cardHeight },
          fixture.label,
          fixture.description?.trim() || fixture.value !== undefined ? `${fixture.description?.trim() ?? ''}${fixture.value !== undefined ? ` · ${fixture.value}` : ''}` : undefined,
          { font: options.font, handDrawn: options.isHandDrawn, seed: options.seed + fixtureIndex },
        ),
      );
    });
  });

  return parts.join('');
}

export const fixtureGridDefinition: ChartDefinition<'FixtureGrid'> = {
  type: 'FixtureGrid',
  name: '赛程网格',
  use: '轮次赛程、分组对阵、活动排期',
  fields: 'items 的 group 为轮次、label 为对阵、description 为时间、value 为场次序号',
  dataShape: 'items',
  render,
};
