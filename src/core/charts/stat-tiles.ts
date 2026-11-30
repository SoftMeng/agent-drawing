import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { renderTile, tileGrid } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 指标磁贴：一屏放几个关键数字，每个磁贴自带色条与注解。
 * 汇报页第一屏该有的样子 —— 数字大、注解小、留白足。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const grid = tileGrid(ctx.area, items.length, 220, 132);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const col = index % grid.columns;
    const row = Math.floor(index / grid.columns);
    const box = {
      x: ctx.area.x + (grid.cellWidth + SPACE.md) * col,
      y: ctx.area.y + (grid.cellHeight + SPACE.md) * row,
      width: grid.cellWidth,
      height: grid.cellHeight,
    };
    const value = typeof item.value === 'number' ? item.value.toLocaleString('zh-CN') : '';
    const delta = typeof item.secondary === 'number' ? item.secondary : undefined;
    const note = [
      item.description ? truncateText(item.description, box.width - SPACE.lg * 2, FONT.archItem) : '',
      delta === undefined ? '' : `${delta > 0 ? '+' : ''}${delta}%`,
    ]
      .filter(Boolean)
      .join(' · ');

    parts.push(
      renderTile({
        box,
        label: item.label,
        value,
        note: note || undefined,
        accent: ctx.color(index % 6),
        theme,
        font,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
    );
  });

  return parts.join('');
}

export const statTilesDefinition: ChartDefinition<'StatTiles'> = {
  type: 'StatTiles',
  name: '指标磁贴',
  use: '关键数字看板、核心指标速览、汇报首页',
  fields: 'items 的 label 为指标名、value 为数值、secondary 为变化百分比、description 为注解',
  dataShape: 'items',
  render,
};
