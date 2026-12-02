import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine, renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 里程碑追踪：横向轴线 + 交替上下标注，达成实心、未达空心。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const axisY = ctx.area.y + ctx.area.height / 2;
  const step = (ctx.area.width - SPACE.xl * 2) / (items.length - 1);
  const startX = ctx.area.x + SPACE.xl;
  const accent = familyOf(ctx.color(2)).accent;
  const parts: string[] = [
    ctx.title(),
    renderLine({ x1: startX, y1: axisY, x2: startX + step * (items.length - 1), y2: axisY, color: DIAGRAM.connector, strokeWidth: 2 }),
  ];

  let doneCount = 0;
  items.forEach((item, index) => {
    const x = startX + step * index;
    const done = /达成|完成|done|已发/i.test(item.description?.trim() ?? '');
    if (done) doneCount += 1;
    const above = index % 2 === 0;
    const stemTop = above ? axisY - 44 : axisY + 44;
    parts.push(
      renderPolyline([{ x, y: axisY }, { x, y: stemTop }], { color: DIAGRAM.connector, strokeWidth: 1, handDrawn: options.isHandDrawn, seed: options.seed + index }),
      renderDot({ cx: x, cy: axisY, r: done ? 6 : 5.5, fill: done ? accent : DIAGRAM.cardFill, stroke: done ? accent : DIAGRAM.connector, strokeWidth: 1.8 }),
      renderTextBlock({
        lines: [truncateText(item.label, step - SPACE.md, FONT.archItem)],
        x,
        y: above ? stemTop - FONT.axisLabel * 0.6 : stemTop + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description?.trim() || ''],
        x,
        y: above ? stemTop + FONT.axisLabel * 0.9 : stemTop + FONT.archItem + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: done ? accent : DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [`${doneCount} / ${items.length} 已达成`],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + FONT.axisLabel,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: doneCount === items.length ? familyOf(ctx.color(3)).accent : DIAGRAM.groupInk,
      anchor: 'end',
      weight: 600,
    }),
  );

  return parts.join('');
}

export const milestoneTrackerDefinition: ChartDefinition<'MilestoneTracker'> = {
  type: 'MilestoneTracker',
  name: '里程碑追踪',
  use: '里程碑达成状态、项目节点检查、交付进度',
  fields: 'items 的 label 为里程碑、description 为日期或状态（含「达成 / 完成」即已达成）',
  dataShape: 'items',
  render,
};
