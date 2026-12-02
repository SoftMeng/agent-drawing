import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick } from './axis-kit.js';
import { tint } from '../util/color.js';
import { FONT } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

const CELL = 34;
const GAP = 5;

/**
 * 活动条带：一天一格，颜色深浅就是当天活动量。
 * 连续投入、断档、爆发一目了然，适合看节奏而不是看数值。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const max = Math.max(...items.map((item) => item.value!));
  // 行数以高度装得下为准，列数随之确定，格子尽量铺满内容区
  const maxRows = Math.max(1, Math.floor((ctx.area.height + GAP) / (CELL + GAP)));
  const naturalCols = Math.max(1, Math.ceil(items.length / maxRows));
  const cols = Math.max(naturalCols, Math.floor((ctx.area.width + GAP) / (CELL + GAP)) || 1);
  const rows = Math.ceil(items.length / cols);
  const cell = Math.min(
    CELL,
    (ctx.area.width - (Math.min(cols, items.length) - 1) * GAP) / Math.min(cols, items.length),
  );
  const gridWidth = Math.min(cols, items.length) * cell + (Math.min(cols, items.length) - 1) * GAP;
  const gridHeight = rows * cell + (rows - 1) * GAP;
  const originX = ctx.area.x + (ctx.area.width - gridWidth) / 2;
  const originY = ctx.area.y + Math.max(0, (ctx.area.height - gridHeight) / 2);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    const x = originX + col * (cell + GAP);
    const y = originY + row * (cell + GAP);
    const strength = item.value! / (max || 1);
    parts.push(
      renderPanel({
        x,
        y,
        width: cell,
        height: cell,
        radius: 7,
        fill: strength > 0.02 ? tint(theme.primaryColor, 0.88 - strength * 0.78) : DIAGRAM.emptyCell,
        stroke: 'none',
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [
        `首 ${items[0]!.label.trim()} · 末 ${items[items.length - 1]!.label.trim()} · 峰值 ${formatTick(max)}`,
      ],
      x: originX,
      y: originY + gridHeight + FONT.axisLabel * 1.6,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'start',
      opacity: 0.72,
    }),
  );

  return parts.join('');
}

export const activityStripDefinition: ChartDefinition<'ActivityStrip'> = {
  type: 'ActivityStrip',
  name: '活动条带',
  use: '投入节奏、连续打卡、断档与爆发',
  fields: 'items 的 label 为日期、value 为活动量，数组顺序即时间顺序',
  dataShape: 'items',
  render,
};
