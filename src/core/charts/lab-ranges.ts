import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { renderRangeBar, statusOf } from './vital-kit.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 检验参考区间：每项一条区间带，标出当前值与异常判定。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const nameW = 150;
  const valueW = 132;
  const plot = {
    x: ctx.area.x + nameW,
    y: ctx.area.y,
    width: ctx.area.width - nameW - valueW,
    height: ctx.area.height,
  };
  const rowHeight = plot.height / items.length;
  const barHeight = Math.min(14, rowHeight * 0.34);
  const band = tint(familyOf(ctx.color(3)).accent, 0.78);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const value = item.value!;
    const low = item.secondary ?? value;
    const high = item.duration ?? value;
    const status = statusOf(value, low, high);
    const statusText = status === 'normal' ? '正常' : status === 'high' ? '偏高' : '偏低';
    const statusColor = status === 'normal' ? DIAGRAM.groupInk : options.theme.dangerColor;
    const padding = (high - low) * 0.6 || Math.abs(value) * 0.1 || 1;
    const y = plot.y + rowHeight * index + (rowHeight - barHeight) / 2;

    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: ctx.area.x + nameW - 20,
        y: plot.y + rowHeight * index + rowHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
        weight: 600,
      }),
      renderRangeBar({
        box: { x: plot.x, y, width: plot.width, height: barHeight },
        min: low - padding,
        max: high + padding,
        low,
        high,
        value,
        band,
        marker: statusColor,
        track: DIAGRAM.emptyCell,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
      renderTextBlock({
        lines: [`${value}`],
        x: ctx.area.x + ctx.area.width - valueW + 64,
        y: plot.y + rowHeight * index + rowHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
        weight: 600,
      }),
      renderTextBlock({
        lines: [statusText],
        x: ctx.area.x + ctx.area.width,
        y: plot.y + rowHeight * index + rowHeight / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: statusColor,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const labRangesDefinition: ChartDefinition<'LabRanges'> = {
  type: 'LabRanges',
  name: '检验参考区间',
  use: '化验单解读、异常值定位、复查对比',
  fields: 'items 的 label 为检验项目、value 为当前值、secondary 为参考下限、duration 为参考上限',
  dataShape: 'items',
  render,
};
