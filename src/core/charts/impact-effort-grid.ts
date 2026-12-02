import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 影响努力矩阵：影响为横轴、努力为纵轴的四象限气泡。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter(
    (item) => item.label.trim() && typeof item.value === 'number' && typeof item.secondary === 'number',
  );
  if (items.length === 0) return '';

  const plot = {
    x: ctx.area.x + 72,
    y: ctx.area.y + 56,
    width: ctx.area.width - 72 - 32,
    height: ctx.area.height - 56 - 48,
  };
  const midX = plot.x + plot.width / 2;
  const midY = plot.y + plot.height / 2;
  const quadrantInk = DIAGRAM.groupInk;
  const quadrants: { text: string; x: number; y: number; anchor: 'start' | 'end' }[] = [
    { text: '高影响 · 低努力，优先做', x: midX + SPACE.md, y: plot.y - FONT.axisLabel * 0.4, anchor: 'start' },
    { text: '高影响 · 高努力，规划做', x: plot.x + plot.width - SPACE.md, y: plot.y - FONT.axisLabel * 0.4, anchor: 'end' },
    { text: '低影响 · 低努力，顺手做', x: midX + SPACE.md, y: plot.y + plot.height + FONT.axisLabel * 1.1, anchor: 'start' },
    { text: '低影响 · 高努力，先不做', x: plot.x + plot.width - SPACE.md, y: plot.y + plot.height + FONT.axisLabel * 1.1, anchor: 'end' },
  ];
  const parts: string[] = [
    ctx.title(),
    renderLine({ x1: plot.x, y1: midY, x2: plot.x + plot.width, y2: midY, color: DIAGRAM.connector, strokeWidth: 1 }),
    renderLine({ x1: midX, y1: plot.y, x2: midX, y2: plot.y + plot.height, color: DIAGRAM.connector, strokeWidth: 1 }),
    ...quadrants.map((quadrant) =>
      renderTextBlock({
        lines: [quadrant.text],
        x: quadrant.x,
        y: quadrant.y,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: quadrantInk,
        anchor: quadrant.anchor,
        weight: 600,
      }),
    ),
  ];

  items.forEach((item, index) => {
    const x = plot.x + plot.width * Math.max(0.04, Math.min(0.96, (item.value ?? 0) / 100));
    const y = plot.y + plot.height * (1 - Math.max(0.06, Math.min(0.94, (item.secondary ?? 0) / 100)));
    const color = familyOf(ctx.color(index % 6)).accent;
    parts.push(
      renderDot({ cx: x, cy: y, r: 17, fill: color, opacity: 0.32 }),
      renderDot({ cx: x, cy: y, r: 5.5, fill: color }),
      renderTextBlock({
        lines: [truncateText(item.label, 110, FONT.archItemMin)],
        x,
        y: y + 34,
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

export const impactEffortGridDefinition: ChartDefinition<'ImpactEffortGrid'> = {
  type: 'ImpactEffortGrid',
  name: '影响努力矩阵',
  use: '需求取舍、优先级四象限、投入产出评估',
  fields: 'items 的 label 为事项、value 为影响（0~100）、secondary 为努力（0~100）',
  dataShape: 'items',
  render,
};
