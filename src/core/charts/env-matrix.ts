import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { gridGeometry, cellRect, renderColumnLabels, renderRowLabels } from './matrix-kit.js';
import { gridArea } from './plot-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 环境矩阵：环境 × 服务，格子标版本。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const envs = [...new Set(items.map((item) => item.group?.trim() || '生产'))];
  const services = [...new Set(items.map((item) => item.label.trim()))];
  const grid = gridGeometry(gridArea(ctx.area, services.length, 64), services.length, envs.length, 120, 40);
  const versionOf = new Map<string, string>();
  for (const item of items) {
    versionOf.set(`${item.group?.trim() || '生产'}|${item.label.trim()}`, item.value === undefined ? '' : `v${item.value}`);
  }

  const parts: string[] = [
    renderColumnLabels(envs, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archGroupTitle }),
    renderRowLabels(services, grid, { font: options.font, ink: DIAGRAM.groupInk, fontSize: FONT.archItem }),
  ];

  services.forEach((service, row) => {
    envs.forEach((env, column) => {
      const version = versionOf.get(`${env}|${service}`);
      if (version === undefined) return;
      const cell = cellRect(grid, row, column);
      parts.push(
        renderDot({ cx: cell.x + cell.width / 2, cy: cell.y + cell.height / 2, r: 6, fill: familyOf(ctx.color(column % 6)).accent, opacity: 0.85 }),
        renderTextBlock({
          lines: [version],
          x: cell.x + cell.width / 2,
          y: cell.y + cell.height / 2 + 20,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const envMatrixDefinition: ChartDefinition<'EnvMatrix'> = {
  type: 'EnvMatrix',
  name: '环境版本矩阵',
  use: '多环境版本分布、发布一致性、配置核对',
  fields: 'items 的 group 为环境、label 为服务、value 为版本号',
  dataShape: 'items',
  render,
};
