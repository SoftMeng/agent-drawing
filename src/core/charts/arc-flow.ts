import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { arcBetween, circleLayout } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 弧流：节点围成一圈，流量以弧线连接，弧的粗细即流量。
 * 环形的关系网，比桑基更紧凑。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;
  const cx = ctx.area.x + ctx.area.width / 2;
  const cy = ctx.area.y + ctx.area.height / 2;
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - 76;
  const positions = circleLayout(nodes.length, cx, cy, radius);
  const indexById = new Map(nodes.map((node, index) => [node.id, index]));
  const maxValue = Math.max(1, ...links.map((link) => link.value ?? 1));

  const parts: string[] = [ctx.title()];

  for (const link of links) {
    const fromIndex = indexById.get(link.from);
    const toIndex = indexById.get(link.to);
    if (fromIndex === undefined || toIndex === undefined) continue;
    const from = positions[fromIndex]!;
    const to = positions[toIndex]!;
    const width = 1.5 + (link.value ?? 1) / maxValue * 9;
    const color = ctx.color(fromIndex % 6);

    const points = arcBetween(
      { x: from.x, y: from.y },
      { x: to.x, y: to.y },
      0.16,
      18,
    );
    parts.push(
      renderPolygon({
        points: [
          ...points,
          { x: points[points.length - 1]!.x, y: points[points.length - 1]!.y + width },
          { x: points[0]!.x, y: points[0]!.y + width },
        ],
        fill: color,
        stroke: 'none',
        opacity: 0.32,
      }),
    );
  }

  positions.forEach((position, index) => {
    const node = nodes[index]!;
    const color = ctx.color(index % 6);
    parts.push(
      renderDot({ cx: position.x, cy: position.y, r: 7, fill: color }),
      renderDot({ cx: position.x, cy: position.y, r: 11, fill: 'none', stroke: color, strokeWidth: 1.4, opacity: 0.5 }),
      renderTextBlock({
        lines: [truncateText(node.label, 90, FONT.archItem)],
        x: position.x,
        y: position.y - 18,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: theme.backgroundColor,
      }),
    );
  });

  return parts.join('');
}

export const arcFlowDefinition: ChartDefinition<'ArcFlow'> = {
  type: 'ArcFlow',
  name: '弧流图',
  use: '环形关系、节点互联、回路网络',
  fields: 'graphData 节点与关系，关系可带 value',
  dataShape: 'graph',
  render,
};
