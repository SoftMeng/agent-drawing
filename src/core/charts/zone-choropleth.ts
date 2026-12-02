import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { gridGeometry, cellRect } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { sequentialFill } from './matrix-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 分区热力图：分区块按指标深浅着色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const zones = [...new Set(items.map((item) => item.group?.trim() || '分区'))];
  const columns = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(zones.length))));
  const rows = Math.ceil(zones.length / columns);
  const grid = gridGeometry(gridArea(ctx.area, rows, 120), rows, columns, 0, 34);
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const parts: string[] = [];

  zones.forEach((zone, zoneIndex) => {
    const row = Math.floor(zoneIndex / columns);
    const column = zoneIndex % columns;
    const cell = cellRect(grid, row, column);
    const members = items.filter((item) => (item.group?.trim() || '分区') === zone);
    const value = Math.max(...members.map((member) => member.value ?? 0), 0);
    const inset = 5;
    const fill = sequentialFill(ctx.color(zoneIndex % 6), value, max);
    parts.push(
      renderSurface({
        path: shapePath('rect', cell.width - inset * 2, cell.height - inset * 2, options.seed + zoneIndex, options.isHandDrawn, 8),
        x: cell.x + inset,
        y: cell.y + inset,
        fill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderTextBlock({
        lines: [zone],
        x: cell.x + cell.width / 2,
        y: cell.y + cell.height / 2 - 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(fill),
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`${value}`],
        x: cell.x + cell.width / 2,
        y: cell.y + cell.height / 2 + 18,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: ctx.ink(fill),
        opacity: 0.8,
        anchor: 'middle',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const zoneChoroplethDefinition: ChartDefinition<'ZoneChoropleth'> = {
  type: 'ZoneChoropleth',
  name: '分区热力图',
  use: '区域指标对比、片区绩效、属地分布',
  fields: 'items 的 group 为分区、label 为说明、value 为指标值',
  dataShape: 'items',
  render,
};
