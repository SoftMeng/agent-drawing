import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutDendrogram } from '../layout/engines/dendrogram.js';

import { branchIndex, childrenOf, renderTreeLinks, rootOf } from './tree-kit.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 树状图：叶子对齐成一行，内部节点是竖线上的结点。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutDendrogram({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      parentId: item.parentId,
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
  });

  const rootId = rootOf(layout);
  const index = branchIndex(layout, childrenOf(layout, rootId));
  const byId = new Map(items.map((item) => [item.id, item]));
  const hasChild = new Set(layout.edges.map((edge) => edge.from));

  const links = renderTreeLinks(layout.edges, {
    color: DIAGRAM.connector,
    strokeWidth: options.theme.strokeWidth,
    handDrawn: options.isHandDrawn,
    seed: options.seed,
    sharp: true,
    opacity: 0.8,
  });

  // 内部节点画成结点并标注名字，叶子画成卡片
  const joints = layout.nodes
    .filter((node) => hasChild.has(node.id))
    .map((node) => {
      const item = byId.get(node.id);
      const cx = node.box.x + node.box.width / 2;
      const cy = node.box.y + node.box.height / 2;
      const dot = renderDot({
        cx,
        cy,
        r: 3.5,
        fill: ctx.color(index.get(node.id) ?? 0),
      });
      if (!item) return dot;
      const label = renderTextBlock({
        lines: [item.label],
        x: cx + 8,
        y: cy + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
        halo: DIAGRAM.markHalo,
      });
      return dot + label;
    })
    .join('');

  // 叶子只写名字，不画框：树状图的经典收束
  const leaves = layout.nodes
    .filter((node) => !hasChild.has(node.id))
    .map((node) => {
      const item = byId.get(node.id);
      if (!item) return '';
      return renderTextBlock({
        lines: [truncateText(item.label, node.box.width, FONT.archItem)],
        x: node.box.x + node.box.width / 2 + 8,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
        halo: DIAGRAM.markHalo,
      });
    })
    .join('');

  return `${ctx.title()}<g>${links}${joints}${leaves}</g>`;
}

export const dendrogramDefinition: ChartDefinition<'Dendrogram'> = {
  type: 'Dendrogram',
  name: '树状图',
  use: '聚类结果、相似度分层、分类谱系',
  fields: 'items[].parentId',
  dataShape: 'items',
  render,
};
