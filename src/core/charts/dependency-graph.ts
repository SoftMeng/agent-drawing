import type { ChartContext, ChartDefinition } from './definition.js';
import { renderCard } from '../primitives/card.js';
import { renderBadge } from '../primitives/mark.js';
import { renderPolyline } from '../primitives/connector.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import type { EngineNodeSpec } from '../layout/engines/types.js';
import { densityFactor } from '../layout/resolve.js';
import { measureText } from '../text/metrics.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 卡片右上角留给徽标的空间。 */
const BADGE_SPACE = 26;
/** 卡片内边距与左侧色条占掉的宽度。 */
const CARD_CHROME = 31;

/**
 * 依赖图：左到右分层排开，箭头指向被依赖的模块。
 * 卡片角上的徽标标出该模块被多少模块依赖。
 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes =
    graph?.nodes ??
    data.items.map((item) => ({ id: item.id, label: item.label, description: item.description }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font, isHandDrawn, seed } = options;

  const layout = layoutWithEngine({
    nodes: nodes.map<EngineNodeSpec>((node) => {
      const width = Math.max(
        120,
        Math.min(240, measureText(node.label, FONT.archItem) + CARD_CHROME + BADGE_SPACE),
      );
      return { id: node.id, width, height: 54, minWidth: 112, minHeight: 48 };
    }),
    edges: edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to })),
    groups: [],
    rankdir: 'LR',
    spacing: densityFactor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const dependents = new Map<string, number>();
  for (const edge of edges) dependents.set(edge.to, (dependents.get(edge.to) ?? 0) + 1);

  const body: string[] = [];

  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    body.push(
      renderPolyline(edge.points, {
        color: theme.mutedColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        marker: ctx.marker,
        sharp: true,
        opacity: 0.6,
      }),
    );
  });

  const byId = new Map(nodes.map((node) => [node.id, node]));
  layout.nodes.forEach((node, index) => {
    const source = byId.get(node.id);
    if (!source) return;
    const count = dependents.get(node.id) ?? 0;
    const textWidth = node.box.width - CARD_CHROME - BADGE_SPACE;

    body.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: truncateText(source.label, textWidth, FONT.archItem),
        description: source.description
          ? truncateText(source.description, node.box.width - CARD_CHROME, FONT.archItem * 0.72)
          : undefined,
        font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: ctx.color(index % 6),
        handDrawn: isHandDrawn,
        seed: seed + index,
        padding: 10,
        radius: 8,
      }),
    );

    if (count > 0) {
      body.push(
        renderBadge({
          x: node.box.x + node.box.width - 26,
          y: node.box.y - 7,
          value: count,
          size: 11,
          fill: theme.primaryColor,
          textColor: '#ffffff',
          ringColor: theme.backgroundColor,
          fontFamily: font.latin,
        }),
      );
    }
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const dependencyGraphDefinition: ChartDefinition<'DependencyGraph'> = {
  type: 'DependencyGraph',
  name: '依赖图',
  use: '模块依赖、服务调用链、构建顺序',
  fields: 'graphData 的节点与依赖边',
  dataShape: 'graph',
  render,
};
