import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { chordArcs, chordRibbon } from './flow-kit.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 环形桑基：节点围成一圈，缎带在圈内流动。
 * 闭环的流向结构，桑基读法换个圆法。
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
  const innerRadius = radius * 0.62;

  const totals = new Map<string, number>();
  for (const link of links) {
    totals.set(link.from, (totals.get(link.from) ?? 0) + (link.value ?? 1));
    totals.set(link.to, (totals.get(link.to) ?? 0) + (link.value ?? 1));
  }

  // 节点角度按吞吐量分配
  const indexById = new Map(nodes.map((node, index) => [node.id, index]));
  const { arcs: arcList, grand: total } = chordArcs(
    nodes.map((node) => node.id),
    totals,
  );
  const arcs = new Map(arcList.map((arc) => [arc.name, arc]));

  const parts: string[] = [ctx.title()];
  const sourceCursor = new Map<string, number>();
  const targetCursor = new Map<string, number>();

  for (const link of links) {
    const source = arcs.get(link.from);
    const target = arcs.get(link.to);
    if (!source || !target) continue;
    const value = link.value ?? 1;
    const sweep = 360 * (value / total);
    const sourceStart = source.start + (sourceCursor.get(link.from) ?? 0);
    const targetStart = target.start + (targetCursor.get(link.to) ?? 0);
    sourceCursor.set(link.from, (sourceCursor.get(link.from) ?? 0) + sweep);
    targetCursor.set(link.to, (targetCursor.get(link.to) ?? 0) + sweep);

    const color = ctx.color((indexById.get(link.from) ?? 0) % 6);
    parts.push(
      renderPolygon({
        points: chordRibbon(cx, cy, radius, innerRadius, sourceStart, sweep, targetStart),
        fill: color,
        stroke: 'none',
        opacity: 0.3,
      }),
    );
  }

  // 节点弧段与标签：标签落在各自弧段的中点角度上
  arcList.forEach((arc, index) => {
    const mid = (arc.start + arc.end) / 2;
    const rad = (mid * Math.PI) / 180;
    const color = ctx.color(index % 6);
    parts.push(
      renderDonutSector({
        cx,
        cy,
        rOuter: radius + 14,
        rInner: radius + 2,
        startAngle: arc.start,
        endAngle: arc.end,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(nodes[index]?.label ?? '', 90, FONT.archItem)],
        x: cx + Math.cos(rad) * (radius + 32),
        y: cy + Math.sin(rad) * (radius + 32) + FONT.archItem * 0.34,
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

export const sankeyCircularDefinition: ChartDefinition<'SankeyCircular'> = {
  type: 'SankeyCircular',
  name: '环形桑基',
  use: '闭环流向、环形结构、循环转化',
  fields: 'graphData 节点与关系，关系可带 value',
  dataShape: 'graph',
  render,
};
