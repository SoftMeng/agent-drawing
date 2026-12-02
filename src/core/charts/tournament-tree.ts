import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { layoutTree } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 锦标赛树：双列对阵与晋级连线，冠军在最右。 */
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
  const maxDepth = Math.max(...items.map((item) => depthOf(item.id, byId)));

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
    const depth = depthOf(item.id, byId);
    const isChampion = depth === maxDepth;
    const color = familyOf(ctx.color(depth % 6)).accent;
    parts.push(
      renderSurface({
        path: shapePath('rect', node.box.width, node.box.height, options.seed + index, options.isHandDrawn, 10),
        x: node.box.x,
        y: node.box.y,
        fill: isChampion ? color : DIAGRAM.cardFill,
        stroke: isChampion ? color : DIAGRAM.cardStroke,
        strokeWidth: isChampion ? 1.8 : 1.2,
      }),
      renderDot({ cx: node.box.x + SPACE.md + 4, cy: node.box.y + node.box.height / 2, r: 4, fill: isChampion ? ctx.ink(color) : color }),
      renderTextBlock({
        lines: [truncateText(item.label, node.box.width - SPACE.lg * 2, FONT.archItem)],
        x: node.box.x + SPACE.lg + 6,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: isChampion ? ctx.ink(color) : DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

function depthOf(id: string, items: Map<string, { parentId?: string }>): number {
  let depth = 0;
  let current = items.get(id);
  while (current?.parentId && depth < 32) {
    depth += 1;
    current = items.get(current.parentId);
  }
  return depth;
}

export const tournamentTreeDefinition: ChartDefinition<'TournamentTree'> = {
  type: 'TournamentTree',
  name: '锦标赛树',
  use: '单败淘汰赛程、晋级树、赛制推演',
  fields: 'items 的 parentId 挂上一轮胜者、label 为队伍',
  dataShape: 'items',
  render,
};
