import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { renderValueAxis } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 海拔带：按海拔分段的柱状分布。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const bands = [...new Set(items.map((item) => item.group?.trim() || '0-500m'))];
  const counts = bands.map((band) => items.filter((item) => (item.group?.trim() || '0-500m') === band).length);
  const maxCount = Math.max(...counts, 1);
  const scale = { min: 0, max: maxCount, step: 1, ticks: Array.from({ length: maxCount + 1 }, (_, i) => i) };
  const plot = { x: ctx.area.x + 56, y: ctx.area.y + 24, width: ctx.area.width - 80, height: ctx.area.height - 80 };
  const step = plot.width / bands.length;
  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
  ];

  bands.forEach((band, index) => {
    const height = (counts[index]! / maxCount) * plot.height;
    const x = plot.x + step * index;
    parts.push(
      renderSurface({
        path: shapePath('rect', Math.min(step * 0.42, 92), height, options.seed + index, options.isHandDrawn, 4),
        x: x + (step - Math.min(step * 0.42, 92)) / 2,
        y: plot.y + plot.height - height,
        fill: familyOf(ctx.color(index % 6)).fill,
        stroke: familyOf(ctx.color(index % 6)).accent,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [band],
        x: x + step / 2,
        y: plot.y + plot.height + 18,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
      renderTextBlock({
        lines: [`${counts[index]}`],
        x: x + step / 2,
        y: plot.y + plot.height - height - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const elevationBandDefinition: ChartDefinition<'ElevationBand'> = {
  type: 'ElevationBand',
  name: '海拔带分布',
  use: '地形分段统计、站点高程分布、区域海拔构成',
  fields: 'items 的 group 为海拔带、label 为地点、value 为高程',
  dataShape: 'items',
  render,
};
