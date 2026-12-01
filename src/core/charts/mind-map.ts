import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMindMap } from '../layout/engines/mindmap.js';
import { densityFactor } from '../layout/resolve.js';
import { branchIndex, childrenOf, renderTreeCards, rootOf } from './tree-kit.js';
import { renderPolyline } from '../primitives/connector.js';
import { readableText } from '../util/color.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 思维导图：根居中，分支左右对开，连线走柔和曲线。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutMindMap({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      parentId: item.parentId,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
    measure: (text, fontSize) => ctx.metrics.width(text, fontSize),
  });

  const rootId = rootOf(layout);
  const index = branchIndex(layout, childrenOf(layout, rootId));

  const links = layout.edges
    .filter((edge) => edge.points.length >= 2)
    .map((edge, i) =>
      renderPolyline(edge.points, {
        color: ctx.color(index.get(edge.to) ?? 0),
        strokeWidth: options.theme.strokeWidth,
        handDrawn: options.isHandDrawn,
        seed: options.seed + i,
        opacity: 0.6,
      }),
    )
    .join('');

  const cards = layout.nodes.flatMap((node) => {
    const item = items.find((entry) => entry.id === node.id);
    if (!item) return [];
    const isRoot = node.id === rootId;
    const branch = ctx.color(index.get(node.id) ?? 0);
    const family = familyOf(branch);
    return [
      {
        id: node.id,
        label: item.label,
        box: node.box,
        color: branch,
        fill: isRoot ? options.theme.primaryColor : family.fill,
        stroke: isRoot ? options.theme.primaryColor : family.stroke,
        ink: isRoot ? readableText(options.theme.primaryColor, DIAGRAM.cardInk) : DIAGRAM.cardInk,
      },
    ];
  });

  const body = renderTreeCards(cards, {
    font: options.font,
    fontSize: FONT.archItem,
    theme: options.theme,
    handDrawn: options.isHandDrawn,
    seed: options.seed + 7,
    shape: 'pill',
    accent: false,
  });

  return `${ctx.title()}<g>${links}${body}</g>`;
}

export const mindMapDefinition: ChartDefinition<'MindMap'> = {
  type: 'MindMap',
  name: '思维导图',
  use: '头脑风暴、知识拆解、主题发散',
  fields: 'items[].parentId',
  dataShape: 'items',
  render,
};
