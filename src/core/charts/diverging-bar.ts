import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderLegend } from './legend-kit.js';
import { formatTick, niceScale } from './axis-kit.js';
import { measureText } from '../text/metrics.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 发散条形图：以中立档为轴心，负面档向左、正面档向右。
 * 适合满意度、评价、风险倾向这类有正负方向的量表。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;

  const levels: string[] = [];
  for (const item of items) {
    const level = item.group?.trim() || '数值';
    if (!levels.includes(level)) levels.push(level);
  }
  const categories: string[] = [];
  for (const item of items) {
    const category = item.label.trim();
    if (!categories.includes(category)) categories.push(category);
  }
  if (categories.length === 0 || levels.length === 0) return '';

  const neutralIndex = Math.floor((levels.length - 1) / 2);
  const colorOf = new Map(levels.map((level, index) => [level, ctx.color(index % 6)]));

  const valueOf = (category: string, level: string) =>
    items.find((item) => item.label.trim() === category && (item.group?.trim() || '数值') === level)
      ?.value ?? 0;

  const halves = categories.map((category) => {
    const left = levels
      .slice(0, neutralIndex)
      .reduce((sum, level) => sum + valueOf(category, level), 0);
    const right = levels
      .slice(neutralIndex + 1)
      .reduce((sum, level) => sum + valueOf(category, level), 0);
    const neutral = valueOf(category, levels[neutralIndex]!);
    return Math.max(left + neutral / 2, right + neutral / 2);
  });
  const halfMax = Math.max(1, ...halves);

  const labelWidth = Math.min(
    200,
    Math.max(...categories.map((category) => measureText(category, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const centerX = plotX + plotWidth / 2;
  const scale = niceScale(0, halfMax);
  // 比例尺按取整后的上界算，刻度才不会溢出绘图区
  const unit = plotWidth / 2 / scale.max;
  // 行高封顶并整体居中：条形图不该摊满整幅画布
  const rowHeight = Math.min(78, ctx.area.height / categories.length);
  const rowsHeight = rowHeight * categories.length;
  const listTop = ctx.area.y + (ctx.area.height - rowsHeight) / 2;
  const barHeight = Math.max(14, Math.min(34, rowHeight * 0.46));

  const parts: string[] = [
    ctx.title(),
    renderLegend(
      levels.map((level) => ({ label: level, color: colorOf.get(level)! })),
      { x: ctx.area.x, y: ctx.area.y - 30, font, ink: theme.mutedColor },
    ),
  ];

  categories.forEach((category, categoryIndex) => {
    const y = listTop + rowHeight * categoryIndex + (rowHeight - barHeight) / 2;

    parts.push(
      renderTextBlock({
        lines: [truncateText(category, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: y + barHeight / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    const neutralValue = valueOf(category, levels[neutralIndex]!);
    let rightEdge = centerX + (neutralValue / 2) * unit;
    for (const level of levels.slice(neutralIndex + 1)) {
      const width = valueOf(category, level) * unit;
      if (width > 0.5) {
        parts.push(
          renderPanel({
            x: rightEdge,
            y,
            width,
            height: barHeight,
            radius: 3,
            fill: colorOf.get(level)!,
            stroke: 'none',
          }),
        );
      }
      rightEdge += width;
    }

    let leftEdge = centerX - (neutralValue / 2) * unit;
    for (const level of [...levels.slice(0, neutralIndex)].reverse()) {
      const width = valueOf(category, level) * unit;
      if (width > 0.5) {
        parts.push(
          renderPanel({
            x: leftEdge - width,
            y,
            width,
            height: barHeight,
            radius: 3,
            fill: colorOf.get(level)!,
            stroke: 'none',
          }),
        );
      }
      leftEdge -= width;
    }

    if (neutralValue > 0) {
      parts.push(
        renderPanel({
          x: centerX - (neutralValue / 2) * unit,
          y,
          width: neutralValue * unit,
          height: barHeight,
          radius: 3,
          fill: colorOf.get(levels[neutralIndex]!)!,
          stroke: 'none',
        }),
      );
    }
  });

  // 中轴与刻度
  parts.push(
    renderPanel({
      x: centerX - 0.5,
      y: listTop,
      width: 1,
      height: rowsHeight,
      fill: theme.mutedColor,
      stroke: 'none',
      opacity: 0.45,
    }),
  );

  for (const tick of scale.ticks) {
    const offset = tick * unit;
    const positions = tick === 0 ? [centerX] : [centerX - offset, centerX + offset];
    for (const x of positions) {
      parts.push(
        renderTextBlock({
          lines: [formatTick(tick)],
          x,
          y: listTop + rowsHeight + FONT.axisLabel * 1.5,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: 'middle',
          opacity: 0.66,
        }),
      );
    }
  }

  return parts.join('');
}

export const divergingBarDefinition: ChartDefinition<'DivergingBar'> = {
  type: 'DivergingBar',
  name: '发散条形图',
  use: '满意度、评价倾向、正负方向的量表',
  fields: 'items 的 label 为题目、group 为档位、value 为数量',
  dataShape: 'items',
  render,
};
