import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 资本开支时间线：按时间排布的支出条，右侧累计汇总。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number' && item.value > 0);
  if (items.length === 0) return '';

  const total = items.reduce((sum, item) => sum + item.value!, 0);
  const max = Math.max(...items.map((item) => item.value!));
  const rows = Math.min(items.length, 8);
  const headH = 40;
  const rowH = Math.min(64, (ctx.area.height - headH) / rows);
  const top = ctx.area.y + headH + (ctx.area.height - headH - rowH * rows) / 2;
  const barX = ctx.area.x + Math.min(180, ctx.area.width * 0.26);
  const barW = ctx.area.width * 0.46;
  const parts: string[] = [
    ctx.title(),
    renderTextBlock({
      lines: [`合计 ${total.toLocaleString('zh-CN')}`],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + FONT.archItem,
      fontSize: FONT.archItem,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      weight: 600,
    }),
  ];

  let cumulative = 0;
  items.slice(0, rows).forEach((item, index) => {
    const y = top + rowH * index;
    const centerY = y + rowH / 2;
    cumulative += item.value!;
    const color = familyOf(ctx.color(index % 6)).accent;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, barX - SPACE.md, FONT.archItem)],
        x: ctx.area.x,
        y: centerY + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', barW * (item.value! / max), 14, options.seed + index, options.isHandDrawn, 7),
        x: barX,
        y: centerY - 7,
        fill: color,
        opacity: 0.75,
      }),
      renderTextBlock({
        lines: [item.value!.toLocaleString('zh-CN')],
        x: barX + barW * (item.value! / max) + SPACE.sm,
        y: centerY + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description?.trim() || `累计 ${Math.round((cumulative / total) * 100)}%`],
        x: ctx.area.x + ctx.area.width,
        y: centerY + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );
  });

  return parts.join('');
}

export const capexTimelineDefinition: ChartDefinition<'CapexTimeline'> = {
  type: 'CapexTimeline',
  name: '资本开支时间线',
  use: '资本支出排期、采购计划、投资项目盘点',
  fields: 'items 的 label 为项目、value 为金额、description 为时间或状态',
  dataShape: 'items',
  render,
};
