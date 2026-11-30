import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { renderDonutSector } from '../primitives/polygon.js';
import { chordArcs, chordRibbon } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 交通流：节点围成一圈，节点之间用弧带连接。
 * 谁去哪里、流量多大，环形读法一眼闭环。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const names: string[] = [];
  for (const item of items) {
    if (!names.includes(item.label)) names.push(item.label);
    const target = item.group?.trim() || '其他';
    if (!names.includes(target)) names.push(target);
  }

  const totals = new Map<string, number>();
  for (const item of items) {
    const target = item.group?.trim() || '其他';
    totals.set(item.label, (totals.get(item.label) ?? 0) + item.value!);
    totals.set(target, (totals.get(target) ?? 0) + item.value!);
  }

  const cx = ctx.area.x + ctx.area.width / 2;
  const cy = ctx.area.y + ctx.area.height / 2;
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - 62;
  const innerRadius = radius * 0.72;

  // 节点角度按总量分配
  const { arcs, grand: total } = chordArcs(names, totals);
  const arcOf = new Map(arcs.map((arc) => [arc.name, arc]));

  const parts: string[] = [ctx.title()];

  // 弧带：源节点子区间 → 目标节点子区间
  const sourceCursor = new Map<string, number>();
  const targetCursor = new Map<string, number>();
  for (const item of items) {
    const source = arcOf.get(item.label)!;
    const target = arcOf.get(item.group?.trim() || '其他')!;
    const sourceStart = source.start + (sourceCursor.get(item.label) ?? 0);
    const targetStart = target.start + (targetCursor.get(item.group?.trim() || '其他') ?? 0);
    const sweep = 360 * (item.value! / total);
    sourceCursor.set(item.label, (sourceCursor.get(item.label) ?? 0) + sweep);
    targetCursor.set(
      item.group?.trim() || '其他',
      (targetCursor.get(item.group?.trim() || '其他') ?? 0) + sweep,
    );

    parts.push(
      renderPolygon({
        points: chordRibbon(cx, cy, radius, innerRadius, sourceStart, sweep, targetStart),
        fill: ctx.color(names.indexOf(item.label) % 6),
        stroke: 'none',
        opacity: 0.32,
      }),
    );
  }

  // 节点弧段与标签：标签落在各自弧段的中点角度上
  arcs.forEach((arc, index) => {
    const mid = (arc.start + arc.end) / 2;
    const rad = (mid * Math.PI) / 180;
    const color = ctx.color(index % 6);
    parts.push(
      renderDonutSector({
        cx,
        cy,
        rOuter: radius + 16,
        rInner: radius + 2,
        startAngle: arc.start,
        endAngle: arc.end,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
    );
    const labelPoint = {
      x: cx + Math.cos(rad) * (radius + 34),
      y: cy + Math.sin(rad) * (radius + 34),
    };
    parts.push(
      renderTextBlock({
        lines: [truncateText(arc.name, 90, FONT.archItem)],
        x: labelPoint.x,
        y: labelPoint.y + FONT.archItem * 0.34,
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

export const transitFlowDefinition: ChartDefinition<'TransitFlow'> = {
  type: 'TransitFlow',
  name: '交通流',
  use: '站点往来、闭环迁移、环形流向',
  fields: 'items 的 label 为起点、group 为终点、value 为流量',
  dataShape: 'items',
  render,
};
