import type { ChartContext, ChartDefinition } from './definition.js';
import { renderTextBlock } from '../text/render.js';
import { concentricRings, ringPath } from './geo-kit.js';
import { renderSurface } from '../primitives/surface.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 等高线图：每个高程点画一组同心等高环（示意级）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const peaks = [...new Set(items.map((item) => item.group?.trim() || '山体'))];
  const parts: string[] = [];
  const plot = { x: ctx.area.x + 40, y: ctx.area.y + 40, width: ctx.area.width - 80, height: ctx.area.height - 80 };

  peaks.forEach((peak, peakIndex) => {
    const members = items.filter((item) => (item.group?.trim() || '山体') === peak);
    const max = Math.max(...members.map((item) => Math.abs(item.value ?? 0)), 1);
    const center = {
      x: plot.x + (plot.width * (peakIndex + 0.5)) / peaks.length,
      y: plot.y + plot.height * 0.5,
    };
    const color = familyOf(ctx.color(peakIndex % 6)).accent;
    members.forEach((member) => {
      const radius = 40 + (Math.abs(member.value ?? 0) / max) * 120;
      const rings = concentricRings(center, radius, 4);
      rings.forEach((ring, ringIndex) => {
        parts.push(
          renderSurface({
            path: ringPath(ring),
            fill: 'none',
            stroke: color,
            strokeWidth: ringIndex === rings.length - 1 ? 1.8 : 1,
            opacity: 0.35 + ringIndex * 0.16,
          }),
        );
      });
    });
    parts.push(
      renderTextBlock({
        lines: [peak],
        x: center.x,
        y: center.y + 8,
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

export const contourPlotDefinition: ChartDefinition<'ContourPlot'> = {
  type: 'ContourPlot',
  name: '等高线图',
  use: '地形起伏、等值分布、密度梯度',
  fields: 'items 的 group 为山体/区域，label 为测点，value 为高程',
  dataShape: 'items',
  render,
};
