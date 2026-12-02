import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { renderSegmentBar } from './vital-kit.js';

/** 夜次列宽与总时长列宽 */
const NIGHT_W = 76;
const TOTAL_W = 84;

/** 分钟数转时长文案。 */
function fmtMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return hours > 0 ? `${hours} 小时 ${rest} 分` : `${rest} 分`;
}

/** 睡眠分期：每夜一行，分期色段按时长比例排布。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const nights = [...new Set(items.map((item) => item.group?.trim() || '夜间'))];
  const stages = [...new Set(items.map((item) => item.label.trim()))];
  const colorOf = (stage: string) => familyOf(ctx.color(stages.indexOf(stage) % 6)).accent;

  const legendH = 32;
  const plot = {
    x: ctx.area.x + NIGHT_W,
    y: ctx.area.y + legendH,
    width: ctx.area.width - NIGHT_W - TOTAL_W,
    height: ctx.area.height - legendH - 12,
  };
  const rowHeight = plot.height / nights.length;
  const barHeight = Math.min(30, rowHeight * 0.5);
  const parts: string[] = [ctx.title()];

  stages.forEach((stage, index) => {
    const x = ctx.area.x + index * 128;
    parts.push(
      renderDot({ cx: x + 5, cy: ctx.area.y + 10, r: 5, fill: colorOf(stage) }),
      renderTextBlock({
        lines: [stage],
        x: x + 16,
        y: ctx.area.y + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  nights.forEach((night, row) => {
    const y = plot.y + rowHeight * row + (rowHeight - barHeight) / 2;
    const members = items.filter((item) => (item.group?.trim() || '夜间') === night);
    const total = members.reduce((sum, member) => sum + (member.value ?? 0), 0);
    parts.push(
      renderTextBlock({
        lines: [night],
        x: ctx.area.x + NIGHT_W - 14,
        y: y + barHeight / 2 + 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
        weight: 600,
      }),
      renderSegmentBar(
        { x: plot.x, y, width: plot.width, height: barHeight },
        members.map((member) => ({
          label: member.label.trim(),
          value: member.value ?? 0,
          color: colorOf(member.label.trim()),
        })),
        {
          seed: options.seed + row,
          handDrawn: options.isHandDrawn,
          font: options.font,
          ink: ctx.ink,
          unit: ' 分',
        },
      ),
      renderTextBlock({
        lines: [fmtMinutes(total)],
        x: plot.x + plot.width + 14,
        y: y + barHeight / 2 + 4,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const sleepStagesDefinition: ChartDefinition<'SleepStages'> = {
  type: 'SleepStages',
  name: '睡眠分期图',
  use: '睡眠结构分析、夜间分期、失眠评估',
  fields: 'items 的 group 为夜次、label 为睡眠阶段、value 为该阶段时长（分钟）',
  dataShape: 'items',
  render,
};
