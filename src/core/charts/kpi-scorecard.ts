import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { tileGrid } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS, SPACE } from '../design/tokens.js';

/**
 * 计分卡：每个指标一块磁贴，读数、达成进度与目标线同看。
 * 经营看板该有的样子 —— 一屏看完，不用翻页。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const grid = tileGrid(ctx.area, items.length, 240, 190);
  const tileHeight = Math.min(200, grid.cellHeight);
  const originY =
    ctx.area.y + Math.max(0, (ctx.area.height - (tileHeight * grid.rows + SPACE.md * (grid.rows - 1))) / 2);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const col = index % grid.columns;
    const row = Math.floor(index / grid.columns);
    const box = {
      x: ctx.area.x + (grid.cellWidth + SPACE.md) * col,
      y: originY + (tileHeight + SPACE.md) * row,
      width: grid.cellWidth,
      height: tileHeight,
    };
    const color = ctx.color(index % 6);
    const ratio = item.value!;
    const target = item.secondary ?? 100;
    const padding = SPACE.lg;

    parts.push(
      renderPanel({
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
      renderPanel({
        x: box.x,
        y: box.y,
        width: box.width,
        height: 5,
        radius: 2.5,
        fill: color,
        stroke: 'none',
      }),
      renderTextBlock({
        lines: [truncateText(item.label, box.width - padding * 2, FONT.archGroup)],
        x: box.x + padding,
        y: box.y + padding + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [String(Math.round(ratio * 10) / 10)],
        x: box.x + padding,
        y: box.y + padding + FONT.archGroup * 0.9 + FONT.nodeLabel * 1.7,
        fontSize: FONT.nodeLabelLarge,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
      }),
    );

    if (item.description) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.description, box.width - padding * 2, FONT.archItem)],
          x: box.x + padding,
          y: box.y + padding + FONT.archGroup * 0.9 + FONT.nodeLabel * 1.7 + FONT.archItem * 1.5,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.8,
        }),
      );
    }

    // 达成进度条与目标刻度
    const barWidth = box.width - padding * 2;
    const barY = box.y + box.height - padding - 26;
    const filled = Math.max(3, barWidth * Math.min(1, ratio / (target || 100)));
    parts.push(
      renderPanel({
        x: box.x + padding,
        y: barY,
        width: barWidth,
        height: 8,
        radius: 4,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderPanel({
        x: box.x + padding,
        y: barY,
        width: filled,
        height: 8,
        radius: 4,
        fill: ratio >= target ? theme.primaryColor : color,
        stroke: 'none',
      }),
      renderPanel({
        x: box.x + padding + barWidth - 1,
        y: barY - 5,
        width: 2,
        height: 18,
        radius: 1,
        fill: DIAGRAM.cardInk,
        stroke: 'none',
        opacity: 0.45,
      }),
      renderTextBlock({
        lines: [`目标 ${Math.round(target)}`],
        x: box.x + padding,
        y: barY - 10,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        opacity: 0.8,
      }),
    );
  });

  return parts.join('');
}

export const kpiScorecardDefinition: ChartDefinition<'KpiScorecard'> = {
  type: 'KpiScorecard',
  name: '计分卡',
  use: '经营看板、目标达成、指标体检',
  fields: 'items 的 label 为指标名、value 为达成值、secondary 为目标值、description 为注解',
  dataShape: 'items',
  render,
};
