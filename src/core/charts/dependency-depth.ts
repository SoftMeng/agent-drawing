import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 依赖深度：组件按依赖层数分列。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const maxDepth = Math.max(...items.map((item) => item.value ?? 0), 1);
  const plot = { x: ctx.area.x + 40, y: ctx.area.y + 30, width: ctx.area.width - 80, height: ctx.area.height - 70 };
  const columnWidth = plot.width / (maxDepth + 1);
  const parts: string[] = [];

  for (let depth = 0; depth <= maxDepth; depth += 1) {
    const members = items.filter((item) => (item.value ?? 0) === depth);
    if (members.length === 0) continue;
    const x = plot.x + columnWidth * depth;
    parts.push(
      renderTextBlock({
        lines: [`第 ${depth} 层`],
        x: x + columnWidth / 2,
        y: plot.y - 12,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
    members.forEach((item, index) => {
      const height = 56;
      const y = plot.y + 12 + index * (height + 12);
      const family = familyOf(ctx.color(depth % 6));
      parts.push(
        renderSurface({
          path: shapePath('rect', columnWidth - 18, height, options.seed + depth + index, options.isHandDrawn, 8),
          x: x + 9,
          y,
          fill: family.fill,
          stroke: family.stroke,
          strokeWidth: 1.2,
        }),
        renderTextBlock({
          lines: [item.label],
          x: x + columnWidth / 2,
          y: y + height / 2 + FONT.archItemMin * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    });
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const dependencyDepthDefinition: ChartDefinition<'DependencyDepth'> = {
  type: 'DependencyDepth',
  name: '依赖深度图',
  use: '依赖层级、架构分层、改造影响面',
  fields: 'items 的 label 为组件、value 为依赖层数（从 0 起）',
  dataShape: 'items',
  render,
};
