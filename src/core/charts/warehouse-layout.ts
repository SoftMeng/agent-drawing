import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCellCard } from './process-kit.js';
import { renderProportionBar } from './plot-kit.js';
import { renderTextBlock } from '../text/render.js';
import { sequentialFill } from './matrix-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 仓库布局：库区横带，带内货架卡按利用率着色。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const zones = [...new Set(items.map((item) => item.group?.trim() || '库区'))];
  const headerH = 30;
  const cardH = 64;
  const bandHeight = Math.min(headerH + cardH + SPACE.md, (ctx.area.height - SPACE.lg * (zones.length - 1)) / zones.length);
  const parts: string[] = [ctx.title()];

  zones.forEach((zone, index) => {
    const y = ctx.area.y + (bandHeight + SPACE.lg) * index;
    const family = familyOf(ctx.color(index % 6));
    const racks = items.filter((item) => (item.group?.trim() || '库区') === zone);

    parts.push(
      renderTextBlock({
        lines: [zone],
        x: ctx.area.x,
        y: y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: family.accent,
        anchor: 'start',
        weight: 700,
      }),
    );

    const cardWidth = Math.min(
      150,
      (ctx.area.width - SPACE.lg * (racks.length - 1)) / Math.max(1, racks.length),
    );
    racks.forEach((rack, rackIndex) => {
      const usage = Math.max(0, Math.min(100, rack.value ?? 0));
      const x = ctx.area.x + rackIndex * (cardWidth + SPACE.lg);
      const fill = sequentialFill(ctx.color(0), usage, 100);

      parts.push(
        renderCellCard({ x, y: y + headerH, width: cardWidth, height: cardH }, rack.label, rack.description, {
          font: options.font,
          handDrawn: options.isHandDrawn,
          seed: options.seed + rackIndex,
        }),
        renderProportionBar(
          { x: x + SPACE.md, y: y + headerH + cardH - 16, width: cardWidth - SPACE.md * 2, height: 6 },
          usage / 100,
          fill,
          { track: DIAGRAM.emptyCell, seed: options.seed + rackIndex + 1, handDrawn: options.isHandDrawn },
        ),
        renderTextBlock({
          lines: [`${usage}%`],
          x: x + cardWidth - SPACE.md,
          y: y + headerH + 22,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    });
  });

  return parts.join('');
}

export const warehouseLayoutDefinition: ChartDefinition<'WarehouseLayout'> = {
  type: 'WarehouseLayout',
  name: '仓库布局图',
  use: '库区规划、货架利用率巡检、仓储盘点',
  fields: 'items 的 group 为库区、label 为货架名、description 为存放说明、value 为利用率（0~100）',
  dataShape: 'items',
  render,
};
