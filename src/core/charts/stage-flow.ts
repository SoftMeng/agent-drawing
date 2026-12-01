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

/**
 * 阶段流：按列分段的流向图，列头标出阶段序号与该段总量。
 * 流向的去向看得清，各段各占多少也看得清。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const graph = data.graphData;
  const nodes: { id: string; label: string; value?: number }[] =
    graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const links = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;
  const headerBand = FONT.archGroup * 3;
  const area = { ...ctx.area, height: ctx.area.height - headerBand };
  const layout = layoutSankey({
    nodes: nodes.map((node) => ({ id: node.id, label: node.label, value: node.value })),
    links: links.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, value: edge.value })),
    area,
    spacing: spacingFor(ctx.hints),
  });

  const colorOf = new Map(nodes.map((node, index) => [node.id, ctx.color(index)]));
  const parts: string[] = [ctx.title()];

  for (const edge of layout.edges) {
    const color = colorOf.get(edge.from) ?? ctx.color(0);
    parts.push(
      renderPolygon({
        points: edge.points,
        fill: tint(color, 0.72),
        stroke: options.theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.85,
      }),
    );
  }

  // 列位即阶段：同列节点归为一个阶段
  const stageByX = new Map<number, { labels: string[]; total: number }>();
  for (const node of layout.nodes) {
    const key = Math.round(node.box.x);
    const entry = stageByX.get(key) ?? { labels: [], total: 0 };
    entry.labels.push(nodes.find((candidate) => candidate.id === node.id)?.label ?? '');
    entry.total += node.box.height;
    stageByX.set(key, entry);
  }

  // 阶段头：序号 + 该段总量
  const stageKeys = [...stageByX.keys()].sort((a, b) => a - b);
  stageKeys.forEach((key, index) => {
    const stage = stageByX.get(key)!;
    const stageValue = stage.labels.reduce((sum, label) => {
      const node = nodes.find((candidate) => candidate.label === label);
      return sum + (node?.value ?? 0);
    }, 0);
    const x = ctx.area.x + (stageKeys.length > 1 ? (index / (stageKeys.length - 1)) * ctx.area.width : ctx.area.width / 2);
    parts.push(
      renderBand({
        x: x - 52,
        y: ctx.area.y,
        width: 104,
        height: FONT.archGroup * 1.7,
        radius: 8,
        fill: DIAGRAM.groupFill,
        stroke: 'none',
      }),
      renderTextBlock({
        lines: [`阶段 ${index + 1}`],
        x,
        y: ctx.area.y + FONT.archGroup * 1.05,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
      }),
      renderTextBlock({
        lines: [`${Math.round(stageValue)}`],
        x,
        y: ctx.area.y + FONT.archGroup * 1.05 + FONT.archItem * 1.35,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  // 节点标签
  const maxX = Math.max(...layout.nodes.map((node) => node.box.x));
  for (const node of layout.nodes) {
    const label = nodes.find((entry) => entry.id === node.id)?.label ?? '';
    const last = node.box.x >= maxX - 1;
    parts.push(
      renderTextBlock({
        lines: [truncateText(label, 120, FONT.archItem)],
        x: last ? node.box.x - 8 : node.box.x + node.box.width + 8,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: last ? 'end' : 'start',
        weight: 600,
        halo: options.theme.backgroundColor,
      }),
    );
  }

  return parts.join('');
}

export const stageFlowDefinition: ChartDefinition<'StageFlow'> = {
  type: 'StageFlow',
  name: '阶段流',
  use: '转化阶段、漏斗流向、阶段转化率',
  fields: 'graphData 节点与关系，关系可带 value',
  dataShape: 'graph',
  render,
};
