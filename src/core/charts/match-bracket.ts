import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderBadge } from '../primitives/mark.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { layoutTree } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 对阵图：淘汰赛晋级树横排，胜者向右晋级。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutTree({
    nodes: items.map((item) => ({ id: item.id, label: item.label, parentId: item.parentId })),
    area: ctx.area,
    spacing: spacingFor(hints),
    direction: 'horizontal',
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(items.map((item) => [item.id, item]));
  const accent = familyOf(ctx.color(0)).accent;
  const parts: string[] = [];

  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    parts.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.6,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        sharp: true,
      }),
    );
  }

  for (const [index, node] of layout.nodes.entries()) {
    const item = byId.get(node.id);
    if (!item) continue;
    const color = familyOf(ctx.color(index % 6)).accent;
    const score = item.description?.trim();
    parts.push(
      renderSurface({
        path: shapePath('rect', node.box.width, node.box.height, options.seed + index, options.isHandDrawn, 10),
        x: node.box.x,
        y: node.box.y,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderBadge({
        x: node.box.x + SPACE.sm,
        y: node.box.y + node.box.height / 2 - 12,
        value: index + 1,
        size: 12,
        fill: color,
        textColor: ctx.ink(color),
        fontFamily: options.font.latin,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, node.box.width - 60, FONT.archItem)],
        x: node.box.x + 42,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
    if (score) {
      parts.push(
        renderTextBlock({
          lines: [score],
          x: node.box.x + node.box.width - SPACE.sm,
          y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: accent,
          anchor: 'end',
          weight: 700,
        }),
      );
    }
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

export const matchBracketDefinition: ChartDefinition<'MatchBracket'> = {
  type: 'MatchBracket',
  name: '对阵图',
  use: '淘汰赛赛程、晋级路径、竞技对阵',
  fields: 'items 的 parentId 挂上一轮胜者、label 为队伍、description 为比分',
  dataShape: 'items',
  render,
};
