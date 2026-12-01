import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutChord } from '../layout/engines/chord.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 弦图：节点占一圈弧，关系画成穿过圆心的缎带。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;
  const layout = layoutChord({
    nodes: nodes.map((node) => ({ id: node.id, label: node.label })),
    links: links.map((edge, index) => ({
      id: `l${index}`,
      from: edge.from,
      to: edge.to,
      value: edge.value,
    })),
    area: ctx.area,
    spacing: spacingFor(ctx.hints),
  });

  const colorOf = new Map(nodes.map((node, index) => [node.id, ctx.color(index % 6)]));
  const parts: string[] = [ctx.title()];

  // 缎带先画，压在弧带之下
  for (const edge of layout.edges) {
    if (edge.id.startsWith('arc:')) continue;
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: tint(colorOf.get(edge.from) ?? ctx.color(0), 0.45),
        stroke: theme.backgroundColor,
        strokeWidth: 0.8,
        opacity: 0.78,
      }),
    );
  }

  for (const edge of layout.edges) {
    if (!edge.id.startsWith('arc:')) continue;
    const color = colorOf.get(edge.from) ?? ctx.color(0);
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.95,
      }),
    );
  }

  const centerX = ctx.area.x + ctx.area.width / 2;
  for (const node of layout.nodes) {
    const label = nodes.find((entry) => entry.id === node.id)?.label ?? '';
    const x = node.box.x + node.box.width / 2;
    const right = x >= centerX;
    parts.push(
      renderTextBlock({
        lines: [truncateText(label, 110, FONT.archItem)],
        x: right ? node.box.x + node.box.width : node.box.x,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: right ? 'end' : 'start',
        weight: 600,
      }),
    );
  }

  return parts.join('');
}

export const chordDefinition: ChartDefinition<'Chord'> = {
  type: 'Chord',
  name: '弦图',
  use: '群体迁移、关联矩阵、关系强度',
  fields: 'graphData 节点与带 value 的关系',
  dataShape: 'graph',
  render,
};
