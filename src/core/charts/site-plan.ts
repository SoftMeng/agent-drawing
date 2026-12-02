import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 站点分布图：站点按容量大小落点，区域分带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const zones = [...new Set(items.map((item) => item.group?.trim() || '区域'))];
  const plot = { x: ctx.area.x + 40, y: ctx.area.y + 40, width: ctx.area.width - 80, height: ctx.area.height - 80 };
  const max = Math.max(...items.map((item) => Math.abs(item.value ?? 0)), 1);
  const parts: string[] = [];

  zones.forEach((zone, zoneIndex) => {
    const members = items.filter((item) => (item.group?.trim() || '区域') === zone);
    const bandX = plot.x + (plot.width * zoneIndex) / zones.length;
    const bandWidth = plot.width / zones.length;
    parts.push(
      renderTextBlock({
        lines: [zone],
        x: bandX + bandWidth / 2,
        y: plot.y - 10,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
    const gridColumns = Math.ceil(Math.sqrt(members.length));
    const gridRows = Math.ceil(members.length / gridColumns);
    members.forEach((member, memberIndex) => {
      const radius = 6 + (Math.abs(member.value ?? 0) / max) * 22;
      const column = memberIndex % gridColumns;
      const row = Math.floor(memberIndex / gridColumns);
      const cx = bandX + (bandWidth * (column + 1)) / (gridColumns + 1);
      const cy = plot.y + (plot.height * (row + 1)) / (gridRows + 1);
      parts.push(
        renderDot({
          cx,
          cy,
          r: radius,
          fill: familyOf(ctx.color(memberIndex % 6)).accent,
          opacity: 0.55,
        }),
        renderTextBlock({
          lines: [truncateText(member.label, 80, FONT.archItemMin)],
          x: cx,
          y: cy + radius + 12,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const sitePlanDefinition: ChartDefinition<'SitePlan'> = {
  type: 'SitePlan',
  name: '站点分布图',
  use: '网点选址、覆盖布局、站点容量',
  fields: 'items 的 group 为区域、label 为站点、value 为容量',
  dataShape: 'items',
  render,
};
