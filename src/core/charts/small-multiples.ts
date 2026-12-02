import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 小倍数图：同一版式的小面板并列，每格一组同量纲的条。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const panels = [...new Set(items.map((item) => item.group?.trim() || '面板'))];
  const columns = Math.min(panels.length, 4);
  const rows = Math.ceil(panels.length / columns);
  const gap = SPACE.lg;
  const panelWidth = (ctx.area.width - gap * (columns - 1)) / columns;
  const panelHeight = Math.min(200, (ctx.area.height - gap * (rows - 1)) / rows);
  const top = ctx.area.y + Math.max(0, (ctx.area.height - (panelHeight * rows + gap * (rows - 1))) / 2);
  const parts: string[] = [];

  panels.forEach((panel, panelIndex) => {
    const column = panelIndex % columns;
    const row = Math.floor(panelIndex / columns);
    const x = ctx.area.x + column * (panelWidth + gap);
    const y = top + row * (panelHeight + gap);
    const members = items.filter((item) => (item.group?.trim() || '面板') === panel);
    const max = Math.max(...members.map((item) => Math.abs(item.value ?? 0)), 1);

    parts.push(
      renderSurface({
        path: shapePath('rect', panelWidth, panelHeight, options.seed + panelIndex, options.isHandDrawn, 10),
        x,
        y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [panel],
        x: x + SPACE.md,
        y: y + 24,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    const barTop = y + 44;
    const barHeight = Math.max(8, (panelHeight - 60) / Math.max(1, members.length) - 14);
    members.forEach((item, index) => {
      const value = item.value ?? 0;
      const width = (Math.abs(value) / max) * (panelWidth - SPACE.md * 2);
      const barY = barTop + index * (barHeight + 14);
      parts.push(
        renderTextBlock({
          lines: [item.label],
          x: x + SPACE.md,
          y: barY - 4,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardDescInk,
          anchor: 'start',
        }),
        renderSurface({
          path: shapePath('rect', Math.max(2, width), barHeight, options.seed + panelIndex + index, options.isHandDrawn, 3),
          x: x + SPACE.md,
          y: barY + 4,
          fill: ctx.color(panelIndex % 6),
          opacity: 0.85,
        }),
      );
    });
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const smallMultiplesDefinition: ChartDefinition<'SmallMultiples'> = {
  type: 'SmallMultiples',
  name: '小倍数图',
  use: '分组对比、同版式多面板、跨区域趋势',
  fields: 'items 的 group 为面板名、label 为条目、value 为数值',
  dataShape: 'items',
  render,
};
