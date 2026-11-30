import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderBottomAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 层级深度分布：每层有多少个节点。
 * 树是「宽而浅」还是「窄而深」，一条柱形直接回答。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const byId = new Map(items.map((item) => [item.id, item]));
  const depthOf = (id: string): number => {
    let depth = 0;
    let current = byId.get(id)?.parentId;
    while (current && byId.has(current)) {
      depth += 1;
      current = byId.get(current)!.parentId;
    }
    return depth;
  };
  const counts = new Map<number, number>();
  for (const item of items) {
    const depth = depthOf(item.id);
    counts.set(depth, (counts.get(depth) ?? 0) + 1);
  }
  const entries = [...counts.entries()].sort((a, b) => a[0] - b[0]);
  const scale = niceScale(0, Math.max(...entries.map(([, count]) => count)));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const plot = {
    x: ctx.area.x,
    y: ctx.area.y,
    width: ctx.area.width,
    height: ctx.area.height - FONT.axisLabel * 2.6,
  };
  const slot = plot.width / entries.length;
  const barWidth = Math.min(72, slot * 0.56);
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  entries.forEach(([depth, count], index) => {
    const centerX = plot.x + slot * (index + 0.5);
    const top = yOf(count);
    parts.push(
      renderPanel({
        x: centerX - barWidth / 2,
        y: top,
        width: barWidth,
        height: Math.max(2, plot.y + plot.height - top),
        radius: 6,
        fill: ctx.color(depth % 6),
        stroke: 'none',
        handDrawn: ctx.options.isHandDrawn,
        seed: ctx.options.seed + depth,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [formatTick(count)],
        x: centerX,
        y: top - 8,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [`第 ${depth + 1} 层`],
        x: centerX,
        y: plot.y + plot.height + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.78,
      }),
    );
  });

  parts.push(renderBottomAxis(scale, plot, style));
  return parts.join('');
}

export const depthHistogramDefinition: ChartDefinition<'DepthHistogram'> = {
  type: 'DepthHistogram',
  name: '层级深度分布',
  use: '树的宽深形态、每层节点数、层级负载',
  fields: 'items 的 label 为节点名、parentId 为上级',
  dataShape: 'items',
  render,
};
