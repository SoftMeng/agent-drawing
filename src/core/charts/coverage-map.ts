import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { renderSurface } from '../primitives/surface.js';
import { concentricRings, ringPath } from './geo-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 覆盖范围图：按层级画同心覆盖环，环越靠内覆盖越高。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layers = [...new Set(items.map((item) => item.group?.trim() || '核心区'))];
  const parts: string[] = [];
  const plot = { x: ctx.area.x + 40, y: ctx.area.y + 40, width: ctx.area.width - 80, height: ctx.area.height - 80 };

  layers.forEach((layer, layerIndex) => {
    const members = items.filter((item) => (item.group?.trim() || '核心区') === layer);
    const value = Math.max(...members.map((item) => item.value ?? 0), 0);
    const max = Math.max(...items.map((item) => item.value ?? 0), 1);
    const center = {
      x: plot.x + plot.width * (0.5 + (layerIndex - (layers.length - 1) / 2) * 0.24),
      y: plot.y + plot.height / 2,
    };
    const radius = 60 + (value / max) * 150;
    const color = familyOf(ctx.color(layerIndex % 6)).accent;
    const rings = concentricRings(center, radius, 3);
    rings.forEach((ring, ringIndex) => {
      parts.push(
        renderSurface({
          path: ringPath(ring),
          fill: color,
          stroke: color,
          strokeWidth: 1,
          opacity: 0.1 + ringIndex * 0.06,
        }),
      );
    });
    parts.push(
      renderTextBlock({
        lines: [`${layer} ${value}%`],
        x: center.x,
        y: center.y + 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const coverageMapDefinition: ChartDefinition<'CoverageMap'> = {
  type: 'CoverageMap',
  name: '覆盖范围图',
  use: '服务覆盖、网点布局、影响半径',
  fields: 'items 的 group 为层级、label 为区域、value 为覆盖率',
  dataShape: 'items',
  render,
};
