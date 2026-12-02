import type { ChartContext, ChartDefinition } from './definition.js';
import { gridGeometry, cellRect, renderColumnLabels } from './matrix-kit.js';
import { renderCellCard, insetCell } from './process-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** SIPOC 角色顺序：供应商 → 输入 → 过程 → 输出 → 客户。 */
const ROLES = ['供应商', '输入', '过程', '输出', '客户'];

/** SIPOC 图：五列要素 + 逐行条目。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const roles = ROLES.filter((role) => items.some((item) => item.group?.trim() === role));
  const columns = roles.length;
  const rows = Math.max(
    1,
    ...roles.map((role) => items.filter((item) => item.group?.trim() === role).length),
  );
  const grid = gridGeometry(gridArea(ctx.area, rows, 88), rows, columns, 20, 40);

  const parts: string[] = [
    renderColumnLabels(
      roles,
      grid,
      { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archGroupTitle },
    ),
  ];

  roles.forEach((role, column) => {
    const cells = items
      .filter((item) => item.group?.trim() === role)
      .sort((a, b) => (a.value ?? 0) - (b.value ?? 0));
    cells.forEach((item, row) => {
      parts.push(
        renderCellCard(insetCell(cellRect(grid, row, column)), item.label, item.description, {
          font: options.font,
          handDrawn: options.isHandDrawn,
          seed: options.seed + column * 11 + row,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const sipocDiagramDefinition: ChartDefinition<'SipocDiagram'> = {
  type: 'SipocDiagram',
  name: 'SIPOC 图',
  use: '流程要素梳理、供应商与客户接口、过程边界',
  fields: 'items 的 group 取 供应商 / 输入 / 过程 / 输出 / 客户，value 为行序，label 为要素',
  dataShape: 'items',
  render,
};
