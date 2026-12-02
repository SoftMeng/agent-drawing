import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutWithEngine } from '../layout/engines/index.js';
import { renderCard } from '../primitives/card.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { spacingFor } from '../layout/spacing.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 情感网络：节点带情感极性，正面绿色、负面红色、中性灰。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  if (!graph || graph.nodes.length === 0) return '';

  const layout = layoutWithEngine({
    nodes: graph.nodes.map((node) => ({
      id: node.id,
      width: Math.max(96, Math.min(170, ctx.metrics.width(node.label, FONT.archItem) + SPACE.lg * 3)),
      height: 52,
      minWidth: 90,
      minHeight: 48,
    })),
    edges: graph.edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to })),
    groups: [],
    rankdir: 'LR',
    spacing: spacingFor(hints),
    area: ctx.area,
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;
  const byId = new Map(graph.nodes.map((node) => [node.id, node]));
  const positive = familyOf(ctx.color(3)).accent;
  const negative = options.theme.dangerColor;

  // 情感极性 → 卡片色条：value 0~100 正面，-100~0 负面
  const colorOf = (value?: number) => {
    if (value === undefined) return DIAGRAM.connector;
    return value >= 0 ? positive : negative;
  };
  const labelOf = (value?: number) => {
    if (value === undefined) return undefined;
    return value >= 0 ? `正面 ${value}` : `负面 ${Math.abs(value)}`;
  };

  const parts: string[] = [];
  layout.edges.forEach((edge, index) => {
    if (edge.points.length < 2) return;
    parts.push(
      renderPolyline(edge.points, {
        color: DIAGRAM.connector,
        strokeWidth: 1.4,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.6,
        sharp: true,
      }),
    );
  });

  for (const [index, node] of layout.nodes.entries()) {
    const source = byId.get(node.id);
    if (!source) continue;
    parts.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: source.label,
        description: labelOf(source.value),
        font: options.font,
        fontSize: FONT.archItem,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        accent: colorOf(source.value),
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
      }),
    );
  }

  const legend = renderTextBlock({
    lines: ['绿 正面 · 红 负面 · 灰 中性'],
    x: ctx.area.x + ctx.area.width,
    y: ctx.area.y - 6,
    fontSize: FONT.archItemMin,
    fontFamily: options.font.latin,
    fontFamilyCjk: options.font.cjk,
    fill: DIAGRAM.groupInk,
    anchor: 'end',
  });

  return `${ctx.title()}${legend}<g transform="translate(${offsetX}, ${offsetY})">${parts.join('')}</g>`;
}

export const sentimentNetworkDefinition: ChartDefinition<'SentimentNetwork'> = {
  type: 'SentimentNetwork',
  name: '情感网络图',
  use: '舆情传播分析、品牌口碑结构、危机节点定位',
  fields: 'graphData 节点 label 为主体、value 为情感值（正数正面 / 负数负面），边为关系',
  dataShape: 'graph',
  render,
};
