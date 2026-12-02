import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { renderArrow } from '../primitives/connector.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 价值流图：流程链（步骤按耗时成比例）+ 耗时构成条。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const total = items.reduce((sum, item) => sum + Math.max(0, item.value ?? 0), 0);
  const chainHeight = 96;
  const blockHeight = chainHeight + 88;
  const chainTop = ctx.area.y + Math.max(0, (ctx.area.height - blockHeight) / 2);
  const gap = 16;
  const available = ctx.area.width - gap * (items.length - 1);
  const minWidth = 96;
  const widths = items.map((item) => {
    const share = total > 0 ? (Math.max(0, item.value ?? 0) / total) * available : available / items.length;
    return Math.max(minWidth, Math.round(share));
  });
  const scale = available / widths.reduce((sum, width) => sum + width, 0);

  const parts: string[] = [];
  let x = ctx.area.x;
  items.forEach((item, index) => {
    const width = widths[index]! * scale;
    const kind = item.group?.trim() || '加工';
    const family = familyOf(ctx.color(index % 6));
    const hours = Math.max(0, item.value ?? 0);
    parts.push(
      renderSurface({
        path: shapePath('rect', width, chainHeight, options.seed + index, options.isHandDrawn, 8),
        x,
        y: chainTop,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, width - SPACE.md * 2, FONT.archItem)],
        x: x + SPACE.md,
        y: chainTop + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [kind],
        x: x + SPACE.md,
        y: chainTop + 46,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'start',
      }),
      renderTextBlock({
        lines: [`${hours} 小时`],
        x: x + SPACE.md,
        y: chainTop + 70,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
    if (index < items.length - 1) {
      parts.push(
        renderArrow({
          x1: x + width + 2,
          y1: chainTop + chainHeight / 2,
          x2: x + width + gap - 2,
          y2: chainTop + chainHeight / 2,
          color: DIAGRAM.connector,
          strokeWidth: options.theme.strokeWidth,
          handDrawn: options.isHandDrawn,
          seed: options.seed + index,
          marker: ctx.marker,
        }),
      );
    }
    x += width + gap;
  });

  // 耗时构成：按类型分段的横条
  const kinds = [...new Set(items.map((item) => item.group?.trim() || '加工'))];
  const barY = chainTop + chainHeight + 40;
  const barWidth = ctx.area.width;
  let cursor = ctx.area.x;
  kinds.forEach((kind, index) => {
    const hours = items
      .filter((item) => (item.group?.trim() || '加工') === kind)
      .reduce((sum, item) => sum + Math.max(0, item.value ?? 0), 0);
    const width = total > 0 ? (hours / total) * barWidth : 0;
    const family = familyOf(ctx.color(index % 6));
    parts.push(
      renderSurface({
        path: shapePath('rect', width, 14, options.seed + index, options.isHandDrawn, 4),
        x: cursor,
        y: barY,
        fill: family.accent,
      }),
      renderTextBlock({
        lines: [`${kind} ${hours}h`],
        x: cursor + 6,
        y: barY + 34,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
    cursor += width;
  });
  parts.push(
    renderTextBlock({
      lines: [`总耗时 ${total} 小时`],
      x: ctx.area.x + ctx.area.width,
      y: barY - 12,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      weight: 700,
    }),
  );

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const valueStreamMapDefinition: ChartDefinition<'ValueStreamMap'> = {
  type: 'ValueStreamMap',
  name: '价值流图',
  use: '流程耗时分析、增值与浪费识别、交付周期',
  fields: 'items 的 label 为步骤、group 为类型（加工 / 等待 / 库存）、value 为耗时小时',
  dataShape: 'items',
  render,
};
