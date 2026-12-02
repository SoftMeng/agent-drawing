import type { ChartContext, ChartDefinition } from './definition.js';
import { renderProportionBar } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

interface Line {
  name: string;
  capacity?: number;
  load?: number;
}

/** 产能平衡：产能与负载成对条形，差值标出过剩或缺口。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const lines: Line[] = [];
  for (const item of items) {
    const name = item.group?.trim() || item.label.trim();
    const line = lines.find((candidate) => candidate.name === name) ?? { name };
    if (item.label.includes('负载')) line.load = item.value;
    else line.capacity = item.value;
    if (!lines.includes(line)) lines.push(line);
  }
  const max = Math.max(...lines.flatMap((line) => [line.capacity ?? 0, line.load ?? 0]), 1);
  const rowH = Math.min(76, (ctx.area.height - SPACE.xl) / lines.length);
  const barW = Math.max(160, ctx.area.width - 136 - 240);
  const parts: string[] = [ctx.title()];

  lines.forEach((line, index) => {
    const y = ctx.area.y + rowH * index;
    const color = familyOf(ctx.color(index % 6)).accent;
    const gap = (line.capacity ?? 0) - (line.load ?? 0);
    const verdict = gap >= 0 ? `富余 ${gap}` : `缺口 ${Math.abs(gap)}`;

    parts.push(
      renderTextBlock({
        lines: [line.name],
        x: ctx.area.x,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: ['产能'],
        x: ctx.area.x + 128,
        y: y + 16,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
      }),
      renderProportionBar(
        { x: ctx.area.x + 136, y: y + 6, width: barW, height: 12 },
        (line.capacity ?? 0) / max,
        DIAGRAM.connector,
        { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
      ),
      renderTextBlock({
        lines: [`${line.capacity ?? 0}`],
        x: ctx.area.x + 136 + barW + SPACE.sm,
        y: y + 16,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
      renderTextBlock({
        lines: ['负载'],
        x: ctx.area.x + 128,
        y: y + rowH - 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
      }),
      renderProportionBar(
        { x: ctx.area.x + 136, y: y + rowH - 24, width: barW, height: 12 },
        (line.load ?? 0) / max,
        color,
        { track: DIAGRAM.emptyCell, seed: options.seed + index + 1, handDrawn: options.isHandDrawn },
      ),
      renderTextBlock({
        lines: [`${line.load ?? 0}`],
        x: ctx.area.x + 136 + barW + SPACE.sm,
        y: y + rowH - 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
      renderTextBlock({
        lines: [verdict],
        x: ctx.area.x + ctx.area.width,
        y: y + rowH / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: gap >= 0 ? DIAGRAM.groupInk : options.theme.dangerColor,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const capacityBalanceDefinition: ChartDefinition<'CapacityBalance'> = {
  type: 'CapacityBalance',
  name: '产能平衡图',
  use: '产线排产核对、产能缺口预警、外包决策',
  fields: 'items 的 group 为产线、label 含 产能 / 负载、value 为对应数值',
  dataShape: 'items',
  render,
};
