import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 混淆矩阵：行是实际、列是预测，对角线是判对的量。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const rows = [...new Set(items.map((item) => item.label.trim()))];
  const columns = [...new Set(items.map((item) => item.group?.trim() || '预测'))];
  const max = Math.max(...items.map((item) => item.value!), 1);

  const layout = layoutMatrix({
    rows: rows.map((row) =>
      columns.map((column) => {
        const item = items.find(
          (entry) => entry.label.trim() === row && (entry.group?.trim() || '预测') === column,
        );
        return {
          id: `${row}|${column}`,
          label: '',
          items: [{ id: `${row}|${column}`, label: String(item?.value ?? 0) }],
        };
      }),
    ),
    area: ctx.area,
    spacing: densityFactor(hints),
    headerHeight: 46,
    labelColumn: 96,
  });

  const parts: string[] = [ctx.title()];

  for (const group of layout.groups) {
    const [row = '', column = ''] = group.id.split('|');
    const item = items.find(
      (entry) => entry.label.trim() === row && (entry.group?.trim() || '预测') === column,
    );
    const value = item?.value ?? 0;
    const diagonal = row === column;
    const ratio = value / max;
    const color = ctx.color(0);

    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: 4,
        fill: diagonal ? tint(color, 0.9 - ratio * 0.7) : DIAGRAM.groupFill,
        stroke: diagonal ? tint(color, 0.5) : DIAGRAM.groupStroke,
        strokeWidth: 1,
      }),
    );

    if (value > 0) {
      parts.push(
        renderTextBlock({
          lines: [String(value)],
          x: group.box.x + group.box.width / 2,
          y: group.box.y + group.box.height / 2 + FONT.axisLabel * 0.34,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
  }

  // 列名（预测）在上，行名（实际）在左
  columns.forEach((column) => {
    const cell = layout.groups.find((group) => group.id.endsWith(`|${column}`));
    if (!cell) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(column, 90, FONT.archItem)],
        x: cell.box.x + cell.box.width / 2,
        y: ctx.area.y + 30,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  rows.forEach((row) => {
    const cell = layout.groups.find((group) => group.id.startsWith(`${row}|`));
    if (!cell) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(row, 90, FONT.archItem)],
        x: ctx.area.x + 84,
        y: cell.box.y + cell.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const confusionMatrixDefinition: ChartDefinition<'ConfusionMatrix'> = {
  type: 'ConfusionMatrix',
  name: '混淆矩阵',
  use: '分类效果评估、模型判别质量',
  fields: 'items 的 label 为实际类别、group 为预测类别、value 为数量',
  dataShape: 'items',
  render,
};
