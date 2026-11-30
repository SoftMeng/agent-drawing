import type { ChartContext, ChartDefinition } from './definition.js';
import { renderNode } from '../primitives/node.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import { tint } from '../util/color.js';
import { FONT, RADIUS } from '../design/tokens.js';
import { layoutTreemap } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';

/** 矩形树图：面积即占比。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { theme, font, textBehavior, isHandDrawn, seed } = options;

  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutTreemap({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      parentId: item.parentId,
      value: item.value,
    })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const body: string[] = [];
  const labels: string[] = [];

  for (const group of layout.groups) {
    if (!group.label) continue;
    body.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: RADIUS.panel,
        fill: tint(ctx.color(0), 0.72),
        stroke: tint(ctx.color(0), 0.35),
        strokeWidth: 1.25,
      }),
    );
    labels.push(
      renderTextBlock({
        lines: [group.label],
        x: group.box.x + 12,
        y: group.box.y + 18,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'start',
        weight: 700,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  for (const [index, node] of layout.nodes.entries()) {
    const item = byId.get(node.id);
    if (!item) continue;
    const em = measureText(item.label, 100) / 100;
    const fontSize = Math.max(
      10,
      Math.min(
        FONT.archItem,
        node.box.height * 0.4,
        em > 0 ? (node.box.width - 20) / em : FONT.archItem,
      ),
    );
    body.push(
      renderNode({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        color: ctx.color(index % 6),
        shape: 'rect',
        theme,
        font,
        textBehavior,
        handDrawn: isHandDrawn,
        seed: seed + index,
        fontSize,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${ctx.area.x}, ${ctx.area.y})">${body.join('')}${labels.join('')}</g>`;
}

export const treemapDefinition: ChartDefinition<'Treemap'> = {
  type: 'Treemap',
  name: '矩形树图',
  use: '构成占比、模块权重、预算分配',
  fields: 'items[].parentId 与 items[].value',
  dataShape: 'items',
  render,
};
