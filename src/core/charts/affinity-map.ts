import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { cellRect, gridGeometry, renderColumnLabels, renderRowLabels, sequentialFill, type LabelStyle } from './matrix-kit.js';
import { readableText } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 关联图谱：两两之间的关联强度矩阵，对角线是自身。
 * 语义距离、相似度、依赖强度，一表看完。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const names: string[] = [];
  for (const item of items) {
    if (!names.includes(item.label)) names.push(item.label);
    const other = item.group?.trim() || '其他';
    if (!names.includes(other)) names.push(other);
  }

  const lookup = new Map<string, number>();
  for (const item of items) {
    lookup.set(`${item.label}@${item.group?.trim() || '其他'}`, item.value!);
  }
  const max = Math.max(...items.map((item) => item.value!), 1);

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
          handDrawn: ctx.options.isHandDrawn,
          seed: ctx.options.seed + rowIndex * 7 + colIndex,
        }),
        renderTextBlock({
          lines: [String(Math.round(value * 10) / 10)],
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

export const affinityMapDefinition: ChartDefinition<'AffinityMap'> = {
  type: 'AffinityMap',
  name: '关联图谱',
  use: '两两关联、相似度矩阵、依赖强度',
  fields: 'items 的 label 为对象、group 为关联对象、value 为关联强度',
  dataShape: 'items',
  render,
};
