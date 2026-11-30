import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutTree } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import {
  branchIndex,
  childrenOf,
  renderTreeCards,
  renderTreeLinks,
  rootOf,
} from './tree-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 横向树：根在左，层级向右推进，连线走直角折线。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutTree({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
    direction: 'horizontal',
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const rootId = rootOf(layout);
  const index = branchIndex(layout, childrenOf(layout, rootId));
  const byId = new Map(items.map((item) => [item.id, item]));

  const links = renderTreeLinks(layout.edges, {
    color: DIAGRAM.connector,
    strokeWidth: options.theme.strokeWidth,
    handDrawn: options.isHandDrawn,
    seed: options.seed,
    sharp: true,
  });

  const cards = layout.nodes.flatMap((node) => {
    const item = byId.get(node.id);
    if (!item) return [];
    return [
      {
        id: node.id,
        label: item.label,
        description: item.description,
        box: node.box,
        color: ctx.color(index.get(node.id) ?? 0),
      },
    ];
  });

  const body = renderTreeCards(cards, {
    font: options.font,
    fontSize: FONT.archItem,
    theme: options.theme,
    handDrawn: options.isHandDrawn,
    seed: options.seed + 7,
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${links}${body}</g>`;
}

export const treeHorizontalDefinition: ChartDefinition<'TreeHorizontal'> = {
  type: 'TreeHorizontal',
  name: '横向树图',
  use: '层级关系、分类拆解、决策路径',
  fields: 'items[].parentId',
  dataShape: 'items',
  render,
};
