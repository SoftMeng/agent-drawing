import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 地毯图：每个观测在数轴上留一道短竖线。
 * 分布的疏密、聚簇与离群全靠线的位置说话，适合叠加在别的图上做补充。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const groups = [...new Set(items.map((item) => item.group?.trim() || '全部'))];
  const scale = niceScale(
    Math.min(...items.map((item) => item.value!)),
    Math.max(...items.map((item) => item.value!)),
  );

  const labelWidth = Math.min(
    160,
    Math.max(...groups.map((group) => ctx.metrics.width(group, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, groups.length, 220);
  const span = scale.max - scale.min || 1;
  const xOf = (value: number) => plotX + (plotWidth * (value - scale.min)) / span;

  const parts: string[] = [ctx.title()];

  groups.forEach((group, index) => {
    const values = items
      .filter((item) => (item.group?.trim() || '全部') === group)
      .map((item) => item.value!);
    const baseY = top + slot * index + slot / 2;

    parts.push(
      renderTextBlock({
        lines: [truncateText(group, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    for (const value of values) {
      parts.push(
        renderLine({
          x1: xOf(value),
          y1: baseY - 9,
          x2: xOf(value),
          y2: baseY + 9,
          color: ctx.color(index % 6),
          strokeWidth: 2,
          opacity: 0.85,
        }),
      );
    }
  });

  parts.push(
    renderLine({
      x1: plotX,
      y1: top + slot * groups.length,
      x2: plotX + plotWidth,
      y2: top + slot * groups.length,
      color: theme.mutedColor,
      strokeWidth: 1,
      opacity: 0.3,
    }),
  );

  for (const tick of scale.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: xOf(tick),
        y: top + slot * groups.length + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.66,
      }),
    );
  }

  return parts.join('');
}

export const rugPlotDefinition: ChartDefinition<'RugPlot'> = {
  type: 'RugPlot',
  name: '地毯图',
  use: '分布疏密、聚簇位置、离群观测标注',
  fields: 'items 的 value 为观测值、group 为分类',
  dataShape: 'items',
  render,
};
