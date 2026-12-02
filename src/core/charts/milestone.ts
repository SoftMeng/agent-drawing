import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderLine } from '../primitives/connector.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { fitText, truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { familyOf } from '../theme/family.js';
import { INK } from '../theme/ink.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 菱形标记的边长。 */
const MARKER = 34;
/** 底板高度：里程碑连成一条带，版面才有重心。 */
const RAIL_H = 200;
/** 时间标签的字号与内边距。 */
const CHIP_SIZE = 12;
const CHIP_PAD = 10;

/**
 * 里程碑：一条时间轴串起关键节点。
 * 菱形标记落在轴上，名称在轴上方，时间点在轴下方。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items;
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = options;
  const slot = ctx.area.width / items.length;
  const axisY = ctx.area.y + ctx.area.height / 2;
  const textWidth = Math.max(48, slot - 24);

  const parts: string[] = [
    ctx.title(),
    renderPanel({
      x: ctx.area.x,
      y: axisY - RAIL_H / 2,
      width: ctx.area.width,
      height: RAIL_H,
      radius: 16,
      fill: familyOf(theme.primaryColor).fill,
      stroke: 'none',
    }),
    renderLine({
      x1: ctx.area.x + 20,
      y1: axisY,
      x2: ctx.area.x + ctx.area.width - 20,
      y2: axisY,
      color: tint(theme.primaryColor, 0.55),
      strokeWidth: 2,
    }),
  ];

  items.forEach((item, index) => {
    const cx = ctx.area.x + slot * (index + 0.5);
    const color = ctx.color(index % 6);

    parts.push(
      renderNode({
        x: cx - MARKER / 2,
        y: axisY - MARKER / 2,
        width: MARKER,
        height: MARKER,
        label: '',
        color,
        shape: 'diamond',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
      }),
    );

    // 名称在轴上方，最多两行
    const name = fitText(item.label, {
      maxWidth: textWidth,
      fontSize: FONT.archItem,
      behavior: 'wrap',
      maxLines: 2,
    });
    const nameBottom = axisY - MARKER / 2 - 14;
    parts.push(
      renderTextBlock({
        lines: name.lines,
        x: cx,
        y: nameBottom - (name.lines.length - 1) * FONT.archItem * 1.25,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        lineHeight: 1.25,
      }),
    );

    // 时间点在轴下方，做成一枚小标签
    const time = item.group?.trim();
    let below = axisY + MARKER / 2 + 14;
    if (time) {
      const chipWidth = ctx.metrics.width(time, CHIP_SIZE) + CHIP_PAD * 2;
      parts.push(
        renderPanel({
          x: cx - chipWidth / 2,
          y: below,
          width: chipWidth,
          height: 22,
          radius: 11,
          fill: DIAGRAM.cardFill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 1,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [truncateText(time, chipWidth - CHIP_PAD, CHIP_SIZE)],
          x: cx,
          y: below + 15,
          fontSize: CHIP_SIZE,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'middle',
        }),
      );
      below += 34;
    }
    if (typeof item.value === 'number') {
      parts.push(
        renderTextBlock({
          lines: [`${Math.round(item.value)}%`],
          x: cx,
          y: below,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: INK,
          anchor: 'middle',
          weight: 700,
        }),
      );
    }
  });

  return parts.join('');
}

export const milestoneDefinition: ChartDefinition<'Milestone'> = {
  type: 'Milestone',
  name: '里程碑',
  use: '关键节点、版本节奏、交付时间点',
  fields: 'items 的 label 为节点名、group 为时间点、value 为完成度百分比',
  dataShape: 'items',
  render,
};
