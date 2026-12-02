import type { ChartContext, ChartDefinition } from './definition.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { renderCellCard, insetCell } from './process-kit.js';
import { gridArea } from './plot-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 服务蓝图：行为行（触点 / 服务行为 / 系统支持）× 阶段列。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layers = [...new Set(items.map((item) => item.group?.trim() || '触点'))];
  const stages = [...new Set(items.map((item) => item.value ?? 1))].sort((a, b) => a - b);
  const grid = gridGeometry(gridArea(ctx.area, layers.length, 88), layers.length, stages.length, 116, 34);

  const cellOf = new Map<string, string>();
  for (const item of items) {
    const layer = item.group?.trim() || '触点';
    const stage = item.value ?? 1;
    const key = `${layer}|${stage}`;
    cellOf.set(key, cellOf.has(key) ? `${cellOf.get(key)} · ${item.label}` : item.label);
  }

  const parts: string[] = [
    renderColumnLabels(
      stages.map((stage) => `阶段 ${stage}`),
      grid,
      { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel },
    ),
    renderRowLabels(
      layers,
      grid,
      { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem },
    ),
  ];

  layers.forEach((layer, row) => {
    stages.forEach((stage, column) => {
      const label = cellOf.get(`${layer}|${stage}`);
      if (!label) return;
      parts.push(
        renderCellCard(insetCell(cellRect(grid, row, column)), label, undefined, {
          font: options.font,
          handDrawn: options.isHandDrawn,
          seed: options.seed + row * 7 + column,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const serviceBlueprintDefinition: ChartDefinition<'ServiceBlueprint'> = {
  type: 'ServiceBlueprint',
  name: '服务蓝图',
  use: '服务设计、触点与后台支撑、跨部门交接',
  fields: 'items 的 group 为行为行（触点 / 服务行为 / 系统支持），value 为阶段序号，label 为内容',
  dataShape: 'items',
  render,
};
