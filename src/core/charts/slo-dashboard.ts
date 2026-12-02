import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTile } from './card-kit.js';
import { familyOf } from '../theme/family.js';
import { FONT, SPACE } from '../design/tokens.js';

/** SLO 仪表盘：每项 SLI 一张达成率磁贴。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const columns = Math.min(items.length, 3);
  const rows = Math.ceil(items.length / columns);
  const gap = SPACE.lg;
  const tileWidth = (ctx.area.width - gap * (columns - 1)) / columns;
  const tileHeight = Math.min(150, (ctx.area.height - gap * (rows - 1)) / rows);
  const top = ctx.area.y + Math.max(0, (ctx.area.height - (tileHeight * rows + gap * (rows - 1))) / 2);
  const parts: string[] = [];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const box = {
      x: ctx.area.x + column * (tileWidth + gap),
      y: top + row * (tileHeight + gap),
      width: tileWidth,
      height: tileHeight,
    };
    const value = item.value ?? 0;
    parts.push(
      renderTile({
        box,
        label: item.label,
        value: `${value >= 99 ? value.toFixed(2) : value.toFixed(1)}%`,
        note: item.description,
        accent: familyOf(ctx.color(index % 6)).accent,
        theme: options.theme,
        font: options.font,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const sloDashboardDefinition: ChartDefinition<'SloDashboard'> = {
  type: 'SloDashboard',
  name: 'SLO 仪表盘',
  use: '服务水平目标、SLI 达成率、稳定性度量',
  fields: 'items 的 label 为 SLI 名称、value 为达成率（0~100）、description 为目标说明',
  dataShape: 'items',
  render,
};
