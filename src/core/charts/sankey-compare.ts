import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderBand } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { layoutSankey } from '../layout/engines/sankey.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

interface Component {
  nodes: { id: string; label: string; value?: number }[];
  edges: { from: string; to: string; value?: number }[];
}

/**
 * 桑基对比：把互不相连的几股流量并排画，结构差异直接对照。
 * 图里若只有一股流，就画一张图，不硬造对比。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;

  // 连通分量：互不相连的节点各成一组
  const parent = new Map<string, string>();
  const find = (id: string): string => {
    const known = parent.get(id);
    if (!known) {
      parent.set(id, id);
      return id;
    }
    if (known === id) return id;
    const root = find(known);
    parent.set(id, root);
    return root;
  };
  for (const node of nodes) find(node.id);
  for (const link of links) {
    const a = find(link.from);
    const b = find(link.to);
    if (a !== b) parent.set(a, b);
  }
  const groups = new Map<string, Component>();
  for (const node of nodes) {
    const root = find(node.id);
    const group = groups.get(root) ?? { nodes: [], edges: [] };
    group.nodes.push(node);
    groups.set(root, group);
  }
  for (const link of links) {
    const root = find(link.from);
    groups.get(root)?.edges.push(link);
  }

  const components = [...groups.values()].filter((component) => component.nodes.length > 0);
  const panels = Math.max(1, components.length);
  const panelGap = SPACE.xl;
  const panelWidth = (ctx.area.width - panelGap * (panels - 1)) / panels;
  const headerBand = FONT.archGroup * 2;

  const parts: string[] = [ctx.title()];

  components.forEach((component, panelIndex) => {
    const panelX = ctx.area.x + (panelWidth + panelGap) * panelIndex;
    const layout = layoutSankey({
      nodes: component.nodes.map((node) => ({ id: node.id, label: node.label, value: node.value })),
      links: component.edges.map((edge, index) => ({
        id: `e${panelIndex}-${index}`,
        from: edge.from,
        to: edge.to,
        value: edge.value,
      })),
      area: { x: panelX, y: ctx.area.y + headerBand, width: panelWidth, height: ctx.area.height - headerBand },
      spacing: spacingFor(ctx.hints),
    });

    const colorOf = new Map(component.nodes.map((node, index) => [node.id, ctx.color(index)]));
    const total = component.nodes.reduce((sum, node) => sum + (node.value ?? 0), 0);

    parts.push(
      renderTextBlock({
        lines: [truncateText(component.nodes[0]?.label ?? '', panelWidth - 20, FONT.archGroup)],
        x: panelX,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${Math.round(total)}`],
        x: panelX + panelWidth,
        y: ctx.area.y + FONT.archGroup,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'end',
        weight: 700,
      }),
    );

    for (const edge of layout.edges) {
      const color = colorOf.get(edge.from) ?? ctx.color(0);
      parts.push(
        renderPolygon({
          points: edge.points,
          fill: tint(color, 0.72),
          stroke: theme.backgroundColor,
          strokeWidth: 1,
          opacity: 0.85,
        }),
      );
    }

    const maxX = Math.max(...layout.nodes.map((node) => node.box.x));
    for (const node of layout.nodes) {
      const color = colorOf.get(node.id) ?? ctx.color(0);
      parts.push(
        renderBand({
          x: node.box.x,
          y: node.box.y,
          width: node.box.width,
          height: node.box.height,
          radius: 3,
          fill: color,
          stroke: 'none',
        }),
      );
      const label = component.nodes.find((entry) => entry.id === node.id)?.label ?? '';
      const last = node.box.x >= maxX - 1;
      parts.push(
        renderTextBlock({
          lines: [truncateText(label, 90, FONT.archItem)],
          x: last ? node.box.x - 6 : node.box.x + node.box.width + 6,
          y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: last ? 'end' : 'start',
          weight: 600,
          halo: theme.backgroundColor,
        }),
      );
    }
  });

  return parts.join('');
}

export const sankeyCompareDefinition: ChartDefinition<'SankeyCompare'> = {
  type: 'SankeyCompare',
  name: '桑基对比',
  use: '多股流量并排、结构对照、路径比较',
  fields: 'graphData 节点与关系；互不相连的节点各成一组并排比较',
  dataShape: 'graph',
  render,
};
