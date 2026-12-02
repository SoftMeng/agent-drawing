import type { ChartContext, ChartDefinition } from './definition.js';
import { tileGrid } from './card-kit.js';
import { renderVitalTile, statusOf } from './vital-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { tint } from '../util/color.js';
import { SPACE } from '../design/tokens.js';

/** 生命体征面板：每项指标一张磁贴，标出当前值与参考区间。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const TILE_H = 150;
  const grid = tileGrid(ctx.area, items.length, 250, TILE_H);
  // 列数取「空格子最少」的方案，避免末行只挂一两张卡
  const columns = [grid.columns, grid.columns - 1, grid.columns + 1]
    .filter((count) => count >= 2 && count <= items.length)
    .sort((a, b) => Math.ceil(items.length / a) * a - Math.ceil(items.length / b) * b || b - a)[0]!;
  const rows = Math.ceil(items.length / columns);
  const cellWidth = (ctx.area.width - SPACE.md * (columns - 1)) / columns;
  const blockHeight = rows * TILE_H + (rows - 1) * SPACE.md;
  const offsetY = ctx.area.y + (ctx.area.height - blockHeight) / 2;
  const band = tint(familyOf(ctx.color(3)).accent, 0.78);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const value = item.value!;
    const low = item.secondary ?? value;
    const high = item.duration ?? value;
    const status = statusOf(value, low, high);
    const unit = item.description?.trim() ?? '';
    const padding = (high - low) * 0.6 || Math.abs(value) * 0.1 || 1;

    parts.push(
      renderVitalTile({
        box: {
          x: ctx.area.x + column * (cellWidth + SPACE.md),
          y: offsetY + row * (TILE_H + SPACE.md),
          width: cellWidth,
          height: TILE_H,
        },
        label: item.label,
        value: unit ? `${value} ${unit}` : `${value}`,
        status,
        statusText: status === 'normal' ? '正常' : status === 'high' ? '偏高' : '偏低',
        statusColor: status === 'normal' ? DIAGRAM.groupInk : options.theme.dangerColor,
        range: { min: low - padding, max: high + padding, low, high, value },
        band,
        rangeText: unit ? `${low} ~ ${high} ${unit}` : `${low} ~ ${high}`,
        font: options.font,
        seed: options.seed + index,
        handDrawn: options.isHandDrawn,
      }),
    );
  });

  return parts.join('');
}

export const vitalsPanelDefinition: ChartDefinition<'VitalsPanel'> = {
  type: 'VitalsPanel',
  name: '生命体征面板',
  use: '体检指标汇总、异常项筛查、随访监测',
  fields: 'items 的 label 为指标名、value 为当前值、secondary 为参考下限、duration 为参考上限、description 为单位',
  dataShape: 'items',
  render,
};
