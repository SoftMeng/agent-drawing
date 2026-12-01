import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 功能对比：功能为行、产品为列，格子里是支持度条。
 * 同样一份能力表，条形比勾叉更能看出差距。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const features: string[] = [];
  const products: string[] = [];
  for (const item of items) {
    if (!features.includes(item.label)) features.push(item.label);
    const product = item.group?.trim() || '产品';
    if (!products.includes(product)) products.push(product);
  }
  const scores = new Map<string, number>();
  for (const item of items) {
    scores.set(`${item.label}@${item.group?.trim() || '产品'}`, item.value!);
  }

  const labelWidth = Math.min(
    190,
    Math.max(...features.map((feature) => ctx.metrics.width(feature, FONT.archGroup))) + SPACE.lg,
  );
  const columnWidth = (ctx.area.width - labelWidth) / products.length;
  const headerBand = FONT.archGroup * 2.6;
  const rowHeight = Math.min(72, (ctx.area.height - headerBand) / features.length);
  const barHeight = Math.min(16, rowHeight * 0.38);
  const maxScore = Math.max(...items.map((item) => item.value!), 1);

  const parts: string[] = [ctx.title()];

  products.forEach((product, index) => {
    const x = ctx.area.x + labelWidth + columnWidth * index;
    const color = ctx.color(index % 6);
    const total = features.reduce(
      (sum, feature) => sum + (scores.get(`${feature}@${product}`) ?? 0),
      0,
    );
    parts.push(
      renderPanel({
        x: x + 4,
        y: ctx.area.y + 2,
        width: columnWidth - 8,
        height: headerBand - SPACE.md,
        radius: 8,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderTextBlock({
        lines: [truncateText(product, columnWidth - SPACE.lg * 2, FONT.archGroup)],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`合计 ${Math.round(total)}`],
        x: x + columnWidth / 2,
        y: ctx.area.y + FONT.archGroup * 0.9 + FONT.archItem * 1.4,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: SURFACE_INK,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  features.forEach((feature, rowIndex) => {
    const y = ctx.area.y + headerBand + rowHeight * rowIndex;
    const centerY = y + rowHeight / 2;
    parts.push(
      renderTextBlock({
        lines: [truncateText(feature, labelWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x,
        y: centerY + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    products.forEach((product, colIndex) => {
      const score = scores.get(`${feature}@${product}`) ?? 0;
      const x = ctx.area.x + labelWidth + columnWidth * colIndex;
      const trackWidth = columnWidth - SPACE.lg * 2 - 44;
      const color = ctx.color(colIndex % 6);
      parts.push(
        renderPanel({
          x: x + SPACE.lg,
          y: centerY - barHeight / 2,
          width: trackWidth,
          height: barHeight,
          radius: barHeight / 2,
          fill: DIAGRAM.groupFill,
          stroke: 'none',
        }),
        renderPanel({
          x: x + SPACE.lg,
          y: centerY - barHeight / 2,
          width: Math.max(2, (trackWidth * score) / maxScore),
          height: barHeight,
          radius: barHeight / 2,
          fill: color,
          stroke: 'none',
        }),
        renderTextBlock({
          lines: [String(Math.round(score))],
          x: x + columnWidth - SPACE.sm,
          y: centerY + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  return parts.join('');
}

export const featureCompareDefinition: ChartDefinition<'FeatureCompare'> = {
  type: 'FeatureCompare',
  name: '功能对比',
  use: '产品能力对比、方案打分、覆盖度评估',
  fields: 'items 的 label 为功能项、group 为产品、value 为支持度分数',
  dataShape: 'items',
  render,
};
