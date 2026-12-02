import type { ChartContext, ChartDefinition } from './definition.js';
import { renderScoreRow } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 人力编制：各部门编制满格条 + 在职填充，右侧缺口。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number' && item.secondary > 0,
  );
  if (items.length === 0) return '';

  const totalPlan = items.reduce((sum, item) => sum + item.secondary!, 0);
  const totalStaff = items.reduce((sum, item) => sum + item.value!, 0);
  const rows = Math.min(items.length, 9);
  const headH = 36;
  const rowH = Math.min(60, (ctx.area.height - headH) / rows);
  const top = ctx.area.y + headH + (ctx.area.height - headH - rowH * rows) / 2;
  const parts: string[] = [
    ctx.title(),
    renderTextBlock({
      lines: [`在职 ${totalStaff} / 编制 ${totalPlan}`],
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

  items.slice(0, rows).forEach((item, index) => {
    const ratio = Math.min(1, item.value! / item.secondary!);
    const gap = item.secondary! - item.value!;
    const full = gap <= 0;
    const color = full ? familyOf(ctx.color(3)).accent : familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderScoreRow(
        {
          box: { x: ctx.area.x, y: top + rowH * index, width: ctx.area.width - 88, height: rowH },
          label: item.label,
          score: `${item.value} / ${item.secondary}`,
          ratio,
          color,
          font: options.font,
          seed: options.seed + index,
          handDrawn: options.isHandDrawn,
        },
      ),
      renderTextBlock({
        lines: [full ? '满编' : `缺 ${gap}`],
        x: ctx.area.x + ctx.area.width,
        y: top + rowH * index + rowH / 2 + FONT.archItemMin * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: full ? familyOf(ctx.color(3)).accent : options.theme.dangerColor,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const headcountPlanDefinition: ChartDefinition<'HeadcountPlan'> = {
  type: 'HeadcountPlan',
  name: '人力编制图',
  use: '编制与在职对比、招聘缺口、部门人力盘点',
  fields: 'items 的 label 为部门、value 为在职人数、secondary 为编制人数',
  dataShape: 'items',
  render,
};
