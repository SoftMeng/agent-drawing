import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import {
  cellRect,
  gridGeometry,
  renderColumnLabels,
  renderRowLabels,
  sequentialFill,
  type LabelStyle,
} from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 成对矩阵：行列是同一批对象，格子是两两之间的战绩或得分。
 * 谁克谁、谁怕谁，一张对称表说完。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const names: string[] = [];
  for (const item of items) {
    const name = item.label.trim();
    if (!names.includes(name)) names.push(name);
  }
  const lookup = new Map<string, number>();
  for (const item of items) {
    lookup.set(`${item.label.trim()}@${item.group?.trim() ?? ''}`, item.value!);
  }
  const max = Math.max(...items.map((item) => item.value!));

  const style: LabelStyle = { font, ink: theme.mutedColor, fontSize: FONT.axisLabel };
  const headerWidth = Math.min(
    130,
    Math.max(...names.map((name) => ctx.metrics.width(name, style.fontSize))) + 24,
  );
  const grid = gridGeometry(ctx.area, names.length, names.length, headerWidth, FONT.axisLabel * 2.4);

  const parts: string[] = [
    ctx.title(),
    renderColumnLabels(names, grid, style),
    renderRowLabels(names, grid, style),
  ];

  names.forEach((rowName, rowIndex) => {
    names.forEach((colName, colIndex) => {
      const rect = cellRect(grid, rowIndex, colIndex);
      if (rowIndex === colIndex) {
        // 对角线：自身，浅灰占位
        parts.push(
          renderPanel({
            ...rect,
            x: rect.x + 1.5,
            y: rect.y + 1.5,
            width: Math.max(2, rect.width - 3),
            height: Math.max(2, rect.height - 3),
            radius: 5,
            fill: DIAGRAM.groupFill,
            stroke: 'none',
          }),
        );
        return;
      }
      const value = lookup.get(`${rowName}@${colName}`) ?? 0;
      const fill = sequentialFill(ctx.color(rowIndex % 6), value, max);
      parts.push(
        renderPanel({
          ...rect,
          x: rect.x + 1.5,
          y: rect.y + 1.5,
          width: Math.max(2, rect.width - 3),
          height: Math.max(2, rect.height - 3),
          radius: 5,
          fill,
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          handDrawn: options.isHandDrawn,
          seed: options.seed + rowIndex * 7 + colIndex,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [String(value)],
          x: rect.x + rect.width / 2,
          y: rect.y + rect.height / 2 + style.fontSize * 0.35,
          fontSize: style.fontSize,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: readableText(fill, DIAGRAM.cardInk, '#ffffff'),
          anchor: 'middle',
          weight: 500,
        }),
      );
    });
  });

  return parts.join('');
}

export const pairMatrixDefinition: ChartDefinition<'PairMatrix'> = {
  type: 'PairMatrix',
  name: '成对矩阵',
  use: '两两对战、互胜关系、相互评价',
  fields: 'items 的 label 为行对象、group 为列对象、value 为得分或胜场',
  dataShape: 'items',
  render,
};
