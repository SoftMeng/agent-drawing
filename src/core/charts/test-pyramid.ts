import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 测试金字塔：层级按数量堆成金字塔。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layers = [...new Set(items.map((item) => item.group?.trim() || '层'))];
  const counts = layers.map((layer) => items.filter((item) => (item.group?.trim() || '层') === layer).length);
  const maxCount = Math.max(...counts, 1);
  const plot = { x: ctx.area.x + 40, y: ctx.area.y + 40, width: ctx.area.width - 80, height: ctx.area.height - 80 };
  const layerHeight = Math.min(90, plot.height / layers.length);
  const parts: string[] = [];

  layers.forEach((layer, index) => {
    // 底层最宽（铺满内容区），逐层收拢成塔
    const width = plot.width * (0.28 + 0.72 * (counts[index]! / maxCount));
    const y = plot.y + plot.height - (index + 1) * layerHeight;
    const family = familyOf(ctx.color(index % 6));
    parts.push(
      renderSurface({
        path: shapePath('rect', width, layerHeight - 10, options.seed + index, options.isHandDrawn, 6),
        x: plot.x + (plot.width - width) / 2,
        y,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [`${layer} · ${counts[index]}`],
        x: plot.x + plot.width / 2,
        y: y + layerHeight / 2 - 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const testPyramidDefinition: ChartDefinition<'TestPyramid'> = {
  type: 'TestPyramid',
  name: '测试金字塔',
  use: '测试分层、用例分布、质量投入',
  fields: 'items 的 group 为测试层级（单元 / 集成 / 端到端），value 为数量',
  dataShape: 'items',
  render,
};
