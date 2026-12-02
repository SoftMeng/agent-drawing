import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { sequentialFill } from './matrix-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 热区图：场地分块热力，色阶即活动热度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const rows = [...new Set(items.map((item) => item.group?.trim() || '区'))];
  const columns = [...new Set(items.map((item) => item.label.trim()))];
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '区'}|${item.label.trim()}`, item.value ?? 0);
  }
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);

  const pitchWidth = Math.min(ctx.area.width * 0.66, 520);
  const pitchHeight = Math.min(ctx.area.height * 0.8, pitchWidth * 1.25);
  const originX = ctx.area.x + (ctx.area.width - pitchWidth) / 2;
  const originY = ctx.area.y + (ctx.area.height - pitchHeight) / 2;
  const cellWidth = pitchWidth / columns.length;
  const cellHeight = pitchHeight / rows.length;
  const parts: string[] = [ctx.title()];

  rows.forEach((row, rowIndex) => {
    columns.forEach((column, columnIndex) => {
      const value = valueOf.get(`${row}|${column}`);
      const fill = value === undefined ? DIAGRAM.emptyCell : sequentialFill(ctx.color(2), value, max);
      parts.push(
        renderSurface({
          path: shapePath('rect', cellWidth - 2, cellHeight - 2, options.seed + rowIndex + columnIndex, options.isHandDrawn, 3),
          x: originX + cellWidth * columnIndex,
          y: originY + cellHeight * rowIndex,
          fill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.6,
        }),
      );
      if (value !== undefined) {
        parts.push(
          renderTextBlock({
            lines: [`${value}`],
            x: originX + cellWidth * (columnIndex + 0.5),
            y: originY + cellHeight * (rowIndex + 0.5) + FONT.archItemMin * 0.35,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: ctx.ink(fill),
            anchor: 'middle',
          }),
        );
      }
    });
  });

  return parts.join('');
}

export const heatZoneDefinition: ChartDefinition<'HeatZone'> = {
  type: 'HeatZone',
  name: '热区图',
  use: '场地活动热区、跑动覆盖、密度分布',
  fields: 'items 的 group 为区带行、label 为区带列、value 为热度',
  dataShape: 'items',
  render,
};
