import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { isoPoint } from './iso-kit.js';
import { shade, tint } from '../util/color.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 棱柱图：三角棱柱一排，柱高随数值。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const slot = ctx.area.width / items.length;
  const half = Math.min(46, slot * 0.34);
  const baseY = ctx.area.y + ctx.area.height * 0.8;
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const height = Math.max(10, ((item.value ?? 0) / max) * ctx.area.height * 0.52);
    const cx = ctx.area.x + slot * (index + 0.5);
    const color = familyOf(ctx.color(index % 6)).accent;
    const apex = { x: cx, y: baseY - height };
    const left = { x: cx - half, y: baseY };
    const right = { x: cx + half, y: baseY };
    const depth = isoPoint(0, half * 0.9);

    parts.push(
      renderPolygon({
        points: [
          { x: left.x, y: left.y },
          { x: apex.x, y: apex.y },
          { x: apex.x + depth.x, y: apex.y + depth.y },
          { x: left.x + depth.x, y: left.y + depth.y },
        ],
        fill: shade(color, 0.24),
      }),
      renderPolygon({
        points: [
          { x: right.x, y: right.y },
          { x: apex.x, y: apex.y },
          { x: apex.x + depth.x, y: apex.y + depth.y },
          { x: right.x + depth.x, y: right.y + depth.y },
        ],
        fill: color,
      }),
      renderPolygon({ points: [left, apex, right], fill: tint(color, 0.42) }),
      renderTextBlock({
        lines: [truncateText(item.label, slot - 8, FONT.archItemMin)],
        x: cx,
        y: baseY + 20,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 500,
      }),
      renderTextBlock({
        lines: [`${item.value}`],
        x: cx,
        y: apex.y - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const prismChartDefinition: ChartDefinition<'PrismChart'> = {
  type: 'PrismChart',
  name: '棱柱图',
  use: '体量对比的棱柱呈现、指标墙、视觉化汇报',
  fields: 'items 的 label 为类目、value 为数值',
  dataShape: 'items',
  render,
};
