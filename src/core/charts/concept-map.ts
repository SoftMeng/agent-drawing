import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderPolyline } from '../primitives/connector.js';
import { arcBetween } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/**
 * 概念图：核心概念居中，相关概念环绕，关系用弧线相连。
 * 语义关系的骨架，一眼看清谁牵着谁。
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
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - 110;

  // 度数最高的概念居中
  const degree = new Map<string, number>();
  for (const link of links) {
    degree.set(link.from, (degree.get(link.from) ?? 0) + 1);
    degree.set(link.to, (degree.get(link.to) ?? 0) + 1);
  }
  const sorted = [...nodes].sort((a, b) => (degree.get(b.id) ?? 0) - (degree.get(a.id) ?? 0));
  const core = sorted[0]!;
  const others = sorted.slice(1);

  const position = new Map<string, { x: number; y: number }>();
  position.set(core.id, { x: cx, y: cy });
  others.forEach((node, index) => {
    const angle = -90 + (360 / Math.max(1, others.length)) * index;
    const rad = (angle * Math.PI) / 180;
    position.set(node.id, {
      x: cx + Math.cos(rad) * radius,
      y: cy + Math.sin(rad) * radius,
    });
  });

  const parts: string[] = [ctx.title()];

  // 关系弧线
  for (const link of links) {
    const from = position.get(link.from);
    const to = position.get(link.to);
    if (!from || !to) continue;
    const points = arcBetween(from, to, 0.12, 14);
    parts.push(
      renderPolyline(points, {
        color: theme.mutedColor,
        strokeWidth: 1.4,
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed,
        opacity: 0.45,
      }),
    );
  }

  // 概念卡
  nodes.forEach((node) => {
    const point = position.get(node.id)!;
    const isCore = node.id === core.id;
    const color = ctx.color(isCore ? 0 : (degree.get(node.id) ?? 0) % 6);
    const boxWidth = isCore ? 168 : 132;
    const boxHeight = isCore ? 56 : 46;

    parts.push(
      renderPanel({
        x: point.x - boxWidth / 2,
        y: point.y - boxHeight / 2,
        width: boxWidth,
        height: boxHeight,
        radius: RADIUS.panel,
        fill: isCore ? color : DIAGRAM.cardFill,
        stroke: isCore ? 'none' : DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
      renderTextBlock({
        lines: [truncateText(node.label, boxWidth - 24, isCore ? FONT.archGroup : FONT.archItem)],
        x: point.x,
        y: point.y + (isCore ? FONT.archGroup * 0.35 : FONT.archItem * 0.35),
        fontSize: isCore ? FONT.archGroup : FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: isCore ? DIAGRAM.markInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 700,
        halo: isCore ? undefined : theme.backgroundColor,
      }),
    );
  });

  return parts.join('');
}

export const conceptMapDefinition: ChartDefinition<'ConceptMap'> = {
  type: 'ConceptMap',
  name: '概念图',
  use: '概念关系、语义骨架、知识结构',
  fields: 'graphData 节点与关系',
  dataShape: 'graph',
  render,
};
