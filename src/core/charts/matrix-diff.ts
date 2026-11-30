import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { divergingFill } from './matrix-kit.js';
import { truncateText } from '../text/layout.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { rowSlots } from './plot-kit.js';

/**
 * 矩阵差异图：每行一对「前 / 后」数值，色条是差值的正负与幅度。
 * 哪里变好、哪里变坏、变化多大 —— 比两列干巴巴的数字直观。
 */
function render(ctx: ChartContext): string {
  const table = ctx.data.tableData;
  if (!table || table.rows.length === 0 || table.headers.length < 3) return '';

  const { theme, font } = ctx.options;
  const rows = table.rows.map((row) => ({
    label: row[0] ?? '',
    before: Number(row[1]) || 0,
    after: Number(row[2]) || 0,
  }));
  const diffs = rows.map((row) => row.after - row.before);
  const maxAbs = Math.max(...diffs.map((diff) => Math.abs(diff)), 1);

  const labelWidth = Math.min(
    180,
    Math.max(...rows.map((row) => ctx.metrics.width(row.label, FONT.archItem))) + SPACE.lg,
  );
  const plotX = ctx.area.x + labelWidth;
  const plotWidth = ctx.area.width - labelWidth;
  const { top, slot } = rowSlots(ctx.area, rows.length, 88);
  const unit = plotWidth / 2 / maxAbs;
  const zeroX = plotX + plotWidth / 2;

  const parts: string[] = [ctx.title()];

  rows.forEach((row, index) => {
    const diff = diffs[index]!;
    const baseY = top + slot * index + slot / 2;
    const barHeight = Math.min(20, slot * 0.36);
    const fill = divergingFill(theme.dangerColor, theme.primaryColor, -diff, maxAbs);
    const barEnd = Math.max(zeroX, zeroX + diff * unit);
    const detail = `${row.before} → ${row.after}`;
    const delta = `${diff >= 0 ? '+' : ''}${Math.round(diff * 10) / 10}`;
    // 右侧放不下就画进条内右端
    const labelFits =
      barEnd + 10 + ctx.metrics.width(detail, FONT.axisLabel) <= ctx.area.x + ctx.area.width - 8;

    parts.push(
      renderTextBlock({
        lines: [truncateText(row.label, labelWidth - 12, FONT.archItem)],
        x: ctx.area.x,
        y: baseY + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 500,
      }),
      renderPanel({
        x: diff >= 0 ? zeroX : zeroX + diff * unit,
        y: baseY - barHeight / 2,
        width: Math.max(3, Math.abs(diff) * unit),
        height: barHeight,
        radius: 4,
        fill,
        stroke: 'none',
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + index,
      }),
      renderTextBlock({
        lines: labelFits ? [detail, delta] : [`${detail}（${delta}）`],
        x: labelFits ? barEnd + 10 : barEnd - 10,
        y: baseY + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: labelFits ? DIAGRAM.cardInk : readableText(fill, DIAGRAM.cardInk, '#ffffff'),
        anchor: labelFits ? 'start' : 'end',
        opacity: 0.85,
      }),
    );
  });

  // 零轴
  parts.push(
    renderPanel({
      x: zeroX - 1,
      y: top,
      width: 2,
      height: slot * rows.length,
      radius: 0,
      fill: theme.mutedColor,
      stroke: 'none',
      opacity: 0.4,
      handDrawn: false,
      seed: 0,
    }),
    renderTextBlock({
      lines: ['← 变差 · 变好 →'],
      x: zeroX,
      y: top - 6,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'middle',
      opacity: 0.7,
    }),
  );

  return parts.join('');
}

export const matrixDiffDefinition: ChartDefinition<'MatrixDiff'> = {
  type: 'MatrixDiff',
  name: '矩阵差异图',
  use: '前后对比、变化幅度、好坏方向',
  fields: 'tableData 的 rows 首格为名称、第 2 列为前值、第 3 列为后值',
  dataShape: 'table',
  render,
};
