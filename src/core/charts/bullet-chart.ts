import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick } from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 子弹图：一行一个指标。
 * 背景是定性区间（未达标 → 达标 → 超额），前景是实际值竖条，竖线是目标值。
 * 每行有自己的量程 —— 指标单位不同，共用一个轴会失真。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const color = ctx.color(0);

  const labelWidth = Math.min(
    220,
    Math.max(...items.map((item) => measureText(item.label, FONT.archItem))) + SPACE.lg,
  );
  const valueWidth = 72;
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth - valueWidth;
  // 行高封顶并整体居中
  const rowHeight = Math.min(96, ctx.area.height / items.length);
  const rowsHeight = rowHeight * items.length;
  const listTop = ctx.area.y + (ctx.area.height - rowsHeight) / 2;
  const bandHeight = Math.max(18, Math.min(30, rowHeight * 0.46));
  const barHeight = Math.max(8, bandHeight * 0.4);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const rowTop = listTop + rowHeight * index;
    const bandTop = rowTop + (rowHeight - bandHeight) / 2;
    const target = item.secondary ?? item.value!;
    const max = Math.max(item.value!, target) * 1.12;
    const xOf = (value: number) => plotX + (plotWidth * value) / max;

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: rowTop + rowHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    // 定性区间：目标以下、目标附近、超出目标
    const edges = [0, target * 0.8, target, max];
    edges.slice(0, -1).forEach((from, bandIndex) => {
      const to = edges[bandIndex + 1]!;
      parts.push(
        renderPanel({
          x: xOf(from),
          y: bandTop,
          width: Math.max(1, xOf(to) - xOf(from)),
          height: bandHeight,
          radius: 3,
          fill: tint(color, 0.9 - bandIndex * 0.14),
          stroke: 'none',
        }),
      );
    });

    // 实际值
    parts.push(
      renderPanel({
        x: plotX,
        y: bandTop + bandHeight - barHeight,
        width: Math.max(2, xOf(item.value!) - plotX),
        height: barHeight,
        radius: 3,
        fill: color,
        stroke: 'none',
      }),
    );

    // 目标值
    if (typeof item.secondary === 'number') {
      const targetX = xOf(item.secondary);
      parts.push(
        renderLine({
          x1: targetX,
          y1: bandTop - 5,
          x2: targetX,
          y2: bandTop + bandHeight + 5,
          color: DIAGRAM.cardInk,
          strokeWidth: 2,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [`目标 ${formatTick(item.secondary)}`],
          x: targetX,
          y: bandTop - 10,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'middle',
        }),
      );
    }

    parts.push(
      renderTextBlock({
        lines: [formatTick(item.value!)],
        x: ctx.area.x + ctx.area.width,
        y: rowTop + rowHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'end',
        weight: 700,
      }),
    );
  });

  return parts.join('');
}

export const bulletChartDefinition: ChartDefinition<'BulletChart'> = {
  type: 'BulletChart',
  name: '子弹图',
  use: '实际值对目标值、绩效达成、达成度对照',
  fields: 'items 的 label 为指标名、value 为实际值、secondary 为目标值',
  dataShape: 'items',
  render,
};
