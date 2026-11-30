import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame, polarPoint } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 径向堆叠条：每个分类占一个圆环，环内按系列径向堆叠。
 * 分类之间的构成差异，摊成同心圆一眼看完。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const frame = polarFrame(ctx.area, 84);

  const categories: string[] = [];
  const series: string[] = [];
  for (const item of items) {
    const category = item.label.trim();
    const name = item.group?.trim() || '数值';
    if (!categories.includes(category)) categories.push(category);
    if (!series.includes(name)) series.push(name);
  }

  const totals = categories.map((category) =>
    items
      .filter((item) => item.label.trim() === category)
      .reduce((sum, item) => sum + item.value!, 0),
  );
  const maxTotal = Math.max(...totals, 1);

  const ringGap = 0.06;
  const inner = frame.radius * 0.22;
  const usable = frame.radius - inner;
  const ringThickness = (usable * (1 - ringGap * (categories.length - 1))) / categories.length;

  const parts: string[] = [ctx.title()];

  categories.forEach((category, catIndex) => {
    const r0 = inner + ringThickness * catIndex;
    const r1 = r0 + ringThickness;
    const categoryItems = items.filter((item) => item.label.trim() === category);
    const total = totals[catIndex]!;
    let cursor = r0;

    // 分类底环：让每个分类的环带边界看得见
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r1,
        rInner: r0,
        startAngle: -90,
        endAngle: 269.9,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
    );

    series.forEach((name, seriesIndex) => {
      const value = categoryItems
        .filter((item) => (item.group?.trim() || '数值') === name)
        .reduce((sum, item) => sum + item.value!, 0);
      if (value <= 0) return;
      const thickness = (ringThickness * value) / (total || 1);
      parts.push(
        renderDonutSector({
          cx: frame.cx,
          cy: frame.cy,
          rOuter: cursor + thickness,
          rInner: cursor,
          startAngle: -90,
          endAngle: 269.9,
          fill: ctx.color(seriesIndex % 6),
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          opacity: 0.92,
        }),
      );
      cursor += thickness;
    });

  });

  // 分类标签统一在所有环之后绘制，避免被外圈盖住
  categories.forEach((category, catIndex) => {
    const r1 = inner + ringThickness * (catIndex + 1);
    const label = polarPoint(frame, r1 + 16, -90);
    parts.push(
      renderTextBlock({
        lines: [truncateText(category, 120, FONT.archItem)],
        x: label.x,
        y: label.y,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  // 总量环：外圈细环表示该分类总量
  categories.forEach((_, catIndex) => {
    const r0 = inner + ringThickness * catIndex;
    const r1 = r0 + ringThickness;
    const ratio = totals[catIndex]! / maxTotal;
    parts.push(
      renderDonutSector({
        cx: frame.cx,
        cy: frame.cy,
        rOuter: r1 + 3,
        rInner: r1 + 1,
        startAngle: -90,
        endAngle: -90 + 360 * ratio,
        fill: theme.mutedColor,
        stroke: 'none',
        opacity: 0.35,
      }),
    );
  });

  return parts.join('');
}

export const radialStackedBarDefinition: ChartDefinition<'RadialStackedBar'> = {
  type: 'RadialStackedBar',
  name: '径向堆叠条',
  use: '分类构成、环形堆叠、多系列占比',
  fields: 'items 的 label 为分类、group 为系列、value 为数值',
  dataShape: 'items',
  render,
};
