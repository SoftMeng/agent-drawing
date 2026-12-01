import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { parseTick, renderTick } from './card-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 定价表：方案列成卡片头，功能行逐条对照。
 * 买哪个版本、贵在哪一档，一张表说清。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 2) return '';

  const { theme, font } = ctx.options;
  const plans = table.headers.slice(1);
  const labelWidth = Math.min(
    200,
    Math.max(...table.rows.map((row) => ctx.metrics.width(row[0] ?? '', FONT.archGroup))) + SPACE.lg,
  );
  const priceRow = table.rows[0]?.[0]?.includes('价格') ? table.rows[0] : undefined;
  const featureRows = priceRow ? table.rows.slice(1) : table.rows;
  const planWidth = (ctx.area.width - labelWidth) / plans.length;
  const headerBand = priceRow ? FONT.nodeLabel * 3.4 : FONT.archGroup * 2.4;
  const rowHeight = Math.min(66, (ctx.area.height - headerBand) / Math.max(1, featureRows.length));

  const parts: string[] = [ctx.title()];

  // 方案头：价格大写，方案名次之
  plans.forEach((plan, index) => {
    const x = ctx.area.x + labelWidth + planWidth * index;
    const color = ctx.color(index % 6);
    parts.push(
      renderPanel({
        x: x + 1,
        y: ctx.area.y,
        width: planWidth - 2,
        height: headerBand - SPACE.sm,
        radius: 10,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderTextBlock({
        lines: [truncateText(plan, planWidth - SPACE.lg * 2, FONT.archGroup)],
        x: x + planWidth / 2,
        y: ctx.area.y + FONT.archGroup * 0.9,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
    if (priceRow) {
      parts.push(
        renderTextBlock({
          lines: [priceRow[index + 1] ?? ''],
          x: x + planWidth / 2,
          y: ctx.area.y + FONT.archGroup * 0.9 + FONT.nodeLabel * 1.3,
          fontSize: FONT.nodeLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: SURFACE_INK,
          anchor: 'middle',
          weight: 700,
        }),
      );
    }
  });

  featureRows.forEach((row, rowIndex) => {
    const y = ctx.area.y + headerBand + rowHeight * rowIndex;
    parts.push(
      renderTextBlock({
        lines: [truncateText(row[0] ?? '', labelWidth - SPACE.lg, FONT.archGroup)],
        x: ctx.area.x,
        y: y + rowHeight / 2 + FONT.archGroup * 0.34,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
    );

    plans.forEach((_, planIndex) => {
      const cell = row[planIndex + 1] ?? '';
      const state = parseTick(cell);
      const x = ctx.area.x + labelWidth + planWidth * planIndex;
      const centerX = x + planWidth / 2;
      const centerY = y + rowHeight / 2;

      if (state) {
        parts.push(
          renderTick(
            state,
            centerX,
            centerY,
            20,
            state === 'yes' ? theme.primaryColor : theme.mutedColor,
          ),
        );
      } else if (cell.trim()) {
        parts.push(
          renderTextBlock({
            lines: [truncateText(cell, planWidth - SPACE.md, FONT.archItem)],
            x: centerX,
            y: centerY + FONT.archItem * 0.34,
            fontSize: FONT.archItem,
            fontFamily: font.latin,
            fontFamilyCjk: font.cjk,
            fill: DIAGRAM.groupInk,
            anchor: 'middle',
          }),
        );
      }
    });

    if (rowIndex > 0) {
      parts.push(
        renderPanel({
          x: ctx.area.x,
          y,
          width: ctx.area.width,
          height: 1,
          radius: 0,
          fill: DIAGRAM.cardStroke,
          stroke: 'none',
          opacity: 0.55,
        }),
      );
    }
  });

  return parts.join('');
}

export const pricingTableDefinition: ChartDefinition<'PricingTable'> = {
  type: 'PricingTable',
  name: '定价表',
  use: '方案比价、套餐对照、版本功能对比',
  fields: 'tableData 的 headers 首列外为方案名；首行为价格（首格写「价格」）；其余每行一项功能',
  dataShape: 'table',
  render,
};
