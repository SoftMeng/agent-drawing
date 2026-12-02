import type { ChartContext, ChartDefinition } from './definition.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { boundedArea } from './process-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 集成计划：系统行 × 阶段列，格子标集成事项。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const systems = [...new Set(items.map((item) => item.group?.trim() || '系统'))];
  const stages = [...new Set(items.map((item) => item.value ?? 1))].sort((a, b) => a - b);
  const grid = gridGeometry(boundedArea(ctx.area, systems.length * 76), systems.length, stages.length, 130, 40);

  const cellOf = new Map<string, string[]>();
  for (const item of items) {
    const key = `${item.group?.trim() || '系统'}|${item.value ?? 1}`;
    cellOf.set(key, [...(cellOf.get(key) ?? []), item.label.trim()]);
  }

  const parts: string[] = [
    renderColumnLabels(
      stages.map((stage) => `阶段 ${stage}`),
      grid,
      { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.axisLabel },
    ),
    renderRowLabels(systems, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  systems.forEach((system, row) => {
    stages.forEach((stage, column) => {
      const labels = cellOf.get(`${system}|${stage}`);
      if (!labels || labels.length === 0) return;
      const cell = cellRect(grid, row, column);
      const color = ctx.color(row % 6);
      parts.push(
        renderDot({ cx: cell.x + 16, cy: cell.y + cell.height / 2, r: 4.5, fill: color }),
        renderTextBlock({
          lines: [truncateText(labels.join('、'), cell.width - 44, FONT.archItem)],
          x: cell.x + 28,
          y: cell.y + cell.height / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const integrationPlanDefinition: ChartDefinition<'IntegrationPlan'> = {
  type: 'IntegrationPlan',
  name: '集成计划图',
  use: '系统集成排期、联调计划、接口交付节奏',
  fields: 'items 的 group 为系统、value 为阶段序号、label 为集成事项',
  dataShape: 'items',
  render,
};
