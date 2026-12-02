import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels, sequentialFill } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 变更热力图：服务 × 日期的变更密度。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const services = [...new Set(items.map((item) => item.group?.trim() || '服务'))];
  const days = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, services.length, 56), services.length, days.length, 110, 40);
  const countOf = new Map<string, number>();
  for (const item of items) {
    const key = `${item.group?.trim() || '服务'}|${item.label.trim()}`;
    countOf.set(key, (countOf.get(key) ?? 0) + 1);
  }
  const max = Math.max(...countOf.values(), 1);
  const parts: string[] = [
    renderColumnLabels(days, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel }),
    renderRowLabels(services, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  services.forEach((service, row) => {
    days.forEach((day, column) => {
      const count = countOf.get(`${service}|${day}`) ?? 0;
      const cell = cellRect(grid, row, column);
      const fill = count > 0 ? sequentialFill(ctx.color(0), count, max) : DIAGRAM.cardFill;
      parts.push(
        renderSurface({
          path: shapePath('rect', cell.width - 4, cell.height - 4, options.seed + row + column, options.isHandDrawn, 4),
          x: cell.x + 2,
          y: cell.y + 2,
          fill,
          stroke: DIAGRAM.cardStroke,
          strokeWidth: 0.8,
        }),
      );
      if (count > 0) {
        parts.push(
          renderTextBlock({
            lines: [`${count}`],
            x: cell.x + cell.width / 2,
            y: cell.y + cell.height / 2 + FONT.archItemMin * 0.35,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: ctx.ink(fill),
            anchor: 'middle',
            weight: 600,
          }),
        );
      }
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const changeHeatmapDefinition: ChartDefinition<'ChangeHeatmap'> = {
  type: 'ChangeHeatmap',
  name: '变更热力图',
  use: '变更密度、发布热点、代码活动分布',
  fields: 'items 的 group 为服务、label 为日期、value 为变更次数',
  dataShape: 'items',
  render,
};
