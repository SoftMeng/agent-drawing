import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { polarFrame } from './polar-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 多轴仪表：每个指标一条半圆仪表，纵向排开。
 * 一屏里几个关键达成率，形状统一、读数一致。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const max = Math.max(...items.map((item) => item.value!));
  // 两列排布：仪表更大，版面也填满
  const columns = items.length > 2 ? 2 : 1;
  const rows = Math.ceil(items.length / columns);
  const cellWidth = (ctx.area.width - SPACE.xl) / columns;
  const bandHeight = ctx.area.height / rows;
  const gaugeRadius = Math.min(cellWidth * 0.26, bandHeight * 0.58);

  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const bandTop = ctx.area.y + bandHeight * row;
    const cx = ctx.area.x + (cellWidth + SPACE.xl) * col + gaugeRadius + SPACE.lg;
    const cy = bandTop + bandHeight * 0.72;
    const ratio = item.value! / (max || 1);
    const color = ctx.color(index % 6);
    const thickness = Math.max(10, gaugeRadius * 0.22);

    parts.push(
      renderDonutSector({
        cx,
        cy,
        rOuter: gaugeRadius,
        rInner: gaugeRadius - thickness,
        startAngle: 180,
        endAngle: 360,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderDonutSector({
        cx,
        cy,
        rOuter: gaugeRadius,
        rInner: gaugeRadius - thickness,
        startAngle: 180,
        endAngle: 180 + 180 * ratio,
        fill: color,
        stroke: 'none',
        opacity: 0.92,
      }),
      renderTextBlock({
        lines: [`${Math.round(ratio * 100)}%`],
        x: cx,
        y: cy - thickness * 0.2,
        fontSize: FONT.nodeLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, cellWidth - gaugeRadius * 2 - SPACE.xxl, FONT.archGroup)],
        x: cx + gaugeRadius + SPACE.xl,
        y: cy - FONT.archGroup * 0.1,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.description ? truncateText(item.description, cellWidth - gaugeRadius * 2 - SPACE.xxl, FONT.archItem) : ''],
        x: cx + gaugeRadius + SPACE.xl,
        y: cy + FONT.archItem * 1.5,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        opacity: 0.8,
      }),
    );
  });

  return parts.join('');
}

export const gaugeMultiDefinition: ChartDefinition<'GaugeMulti'> = {
  type: 'GaugeMulti',
  name: '多轴仪表',
  use: '多指标达成率、并列仪表盘、KPI 速览',
  fields: 'items 的 label 为指标名、value 为当前值（组内最大值为满值）',
  dataShape: 'items',
  render,
};
