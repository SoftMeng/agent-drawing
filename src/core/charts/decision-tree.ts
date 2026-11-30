import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { layoutTree } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import { measureText } from '../text/metrics.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 决策树：从左到右的判断链，分支写清条件。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const layout = layoutTree({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
      edgeLabel: item.description,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
    direction: 'horizontal',
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const body: string[] = [];
  for (const [index, edge] of layout.edges.entries()) {
    if (edge.points.length < 2) continue;
    body.push(
      renderPolyline(edge.points, {
        color: theme.mutedColor,
        strokeWidth: theme.strokeWidth,
        handDrawn: isHandDrawn,
        seed: seed + index,
        sharp: true,
        opacity: 0.8,
      }),
    );
    if (!edge.label || !edge.labelPoint) continue;
    body.push(
      renderTextBlock({
        lines: [edge.label],
        x: edge.labelPoint.x,
        y: edge.labelPoint.y,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
        halo: '#ffffff',
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  layout.nodes.forEach((node, index) => {
    const item = byId.get(node.id);
    if (!item) return;
    const width = Math.max(110, Math.min(200, measureText(item.label, FONT.archItem) + SPACE.xl * 2));
    body.push(
      renderNode({
        x: node.box.x + (node.box.width - width) / 2,
        y: node.box.y,
        width,
        height: node.box.height,
        label: item.label,
        color: ctx.color(index % 5),
        shape: 'rect',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize: FONT.archItem,
      }),
    );
  });

  return `${ctx.title()}<g transform="translate(${offsetX}, ${offsetY})">${body.join('')}</g>`;
}

export const decisionTreeDefinition: ChartDefinition<'DecisionTree'> = {
  type: 'DecisionTree',
  name: '决策树',
  use: '判断逻辑、分类规则、决策路径',
  fields: 'items[].parentId 与 items[].description 作为分支条件',
  dataShape: 'items',
  render,
};
