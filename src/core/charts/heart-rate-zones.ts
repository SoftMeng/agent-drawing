import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { renderSegmentBar } from './vital-kit.js';
import { renderProportionBar } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 区间名列宽与数值列宽 */
const NAME_W = 168;
const VALUE_W = 150;

/** 心率区间：各强度区间的累计时长与占比。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const colorOf = (index: number) => familyOf(ctx.color(index % 6)).accent;
  const maxMinutes = Math.max(...items.map((item) => item.value ?? 0), 1);
  const total = items.reduce((sum, item) => sum + (item.value ?? 0), 0);

  const summaryH = 26;
  const plot = {
    x: ctx.area.x + NAME_W,
    y: ctx.area.y + summaryH + 26,
    width: ctx.area.width - NAME_W - VALUE_W,
    height: ctx.area.height - summaryH - 40,
  };
  const rowHeight = plot.height / items.length;
  const parts: string[] = [ctx.title()];

  // 顶部：各区间时长占比
  parts.push(
    renderSegmentBar(
      { x: ctx.area.x, y: ctx.area.y, width: ctx.area.width, height: 18 },
      items.map((item, index) => ({ label: item.label, value: item.value ?? 0, color: colorOf(index) })),
      { seed: options.seed, handDrawn: options.isHandDrawn, font: options.font, ink: ctx.ink, unit: ' 分' },
    ),
  );

  items.forEach((item, index) => {
    const y = plot.y + rowHeight * index;
    const minutes = item.value ?? 0;
    const share = total > 0 ? Math.round((minutes / total) * 100) : 0;
    const color = colorOf(index);
    const low = item.secondary;
    const high = item.duration;

    parts.push(
      renderTextBlock({
        lines: [item.label],
        x: ctx.area.x,
        y: y + 18,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [low !== undefined && high !== undefined ? `${low}~${high} 次/分` : ''],
        x: ctx.area.x,
        y: y + 36,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'start',
      }),
      renderProportionBar(
        { x: plot.x, y: y + 12, width: plot.width, height: 18 },
        minutes / maxMinutes,
        color,
        { track: DIAGRAM.emptyCell, seed: options.seed + index, handDrawn: options.isHandDrawn },
      ),
      renderTextBlock({
        lines: [`${minutes} 分钟 · ${share}%`],
        x: ctx.area.x + ctx.area.width,
        y: y + 26,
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

export const heartRateZonesDefinition: ChartDefinition<'HeartRateZones'> = {
  type: 'HeartRateZones',
  name: '心率区间分布',
  use: '运动强度分析、训练负荷评估、配速复盘',
  fields: 'items 的 label 为强度区间、value 为累计分钟、secondary 为心率下限、duration 为心率上限',
  dataShape: 'items',
  render,
};
