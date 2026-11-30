import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderBand } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 流带图：起点与终点两列，缎带把两列连起来。
 * 两个集合之间的往来，一次看全。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const sources: string[] = [];
  const targets: string[] = [];
  for (const item of items) {
    if (!sources.includes(item.label)) sources.push(item.label);
    const target = item.group?.trim() || '其他';
    if (!targets.includes(target)) targets.push(target);
  }

  const total = items.reduce((sum, item) => sum + item.value!, 0);
  const max = Math.max(...items.map((item) => item.value!));
  const labelBand = FONT.archItem * 2.4;
  const leftWidth = 120;
  const rightWidth = 120;
  const trackWidth = ctx.area.width - leftWidth - rightWidth;
  const height = ctx.area.height - labelBand;

  // 两侧按总量分配高度
  const sourceTotals = sources.map((source) =>
    items.filter((item) => item.label === source).reduce((sum, item) => sum + item.value!, 0),
  );
  const targetTotals = targets.map((target) =>
    items.filter((item) => (item.group?.trim() || '其他') === target).reduce((sum, item) => sum + item.value!, 0),
  );
  const scale = height / Math.max(total, 1);

  const parts: string[] = [ctx.title()];

  // 起点与终点节点
  const drawNodes = (
    names: string[],
    totals: number[],
    x: number,
    colorOf: (index: number) => string,
  ): void => {
    let cursor = ctx.area.y + labelBand;
    names.forEach((name, index) => {
      const nodeHeight = Math.max(10, totals[index]! * scale);
      const color = colorOf(index);
      parts.push(
        renderBand({
          x,
          y: cursor,
          width: 14,
          height: nodeHeight,
          radius: 4,
          fill: color,
          stroke: 'none',
        }),
        renderTextBlock({
          lines: [truncateText(name, leftWidth - 20, FONT.archItem)],
          x: x + (x < ctx.area.x + ctx.area.width / 2 ? -10 : 24),
          y: cursor + nodeHeight / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: x < ctx.area.x + ctx.area.width / 2 ? 'end' : 'start',
          weight: 600,
          halo: theme.backgroundColor,
        }),
      );
      cursor += nodeHeight + SPACE.sm;
    });
  };

  const sourceColor = new Map(sources.map((name, index) => [name, ctx.color(index % 6)]));
  drawNodes(sources, sourceTotals, ctx.area.x + leftWidth - 14, (index) =>
    sourceColor.get(sources[index]!) ?? ctx.color(0),
  );

  // 缎带
  const sourceCursor = new Map<string, number>();
  const targetCursor = new Map<string, number>();
  for (const item of items) {
    const source = item.label;
    const target = item.group?.trim() || '其他';
    const sourceStart = ctx.area.y + labelBand + (sourceCursor.get(source) ?? 0);
    const targetStart = ctx.area.y + labelBand + (targetCursor.get(target) ?? 0);
    const thickness = Math.max(2, item.value! * scale);
    sourceCursor.set(source, (sourceCursor.get(source) ?? 0) + thickness + SPACE.sm);
    targetCursor.set(target, (targetCursor.get(target) ?? 0) + thickness + SPACE.sm);

    const x1 = ctx.area.x + leftWidth;
    const x2 = ctx.area.x + leftWidth + trackWidth;
    const color = sourceColor.get(source) ?? ctx.color(0);
    parts.push(
      renderPolygon({
        points: [
          { x: x1, y: sourceStart },
          { x: x2, y: targetStart },
          { x: x2, y: targetStart + thickness },
          { x: x1, y: sourceStart + thickness },
        ],
        fill: color,
        stroke: 'none',
        opacity: 0.35,
      }),
    );
  }

  const targetColor = new Map(targets.map((name, index) => [name, ctx.color((index + 3) % 6)]));
  drawNodes(targets, targetTotals, ctx.area.x + leftWidth + trackWidth + 14, (index) =>
    targetColor.get(targets[index]!) ?? ctx.color(0),
  );

  parts.push(
    renderTextBlock({
      lines: [`共 ${Math.round(total)}`],
      x: ctx.area.x + ctx.area.width / 2,
      y: ctx.area.y + labelBand - 8,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'middle',
      opacity: 0.85,
    }),
  );

  return parts.join('');
}

export const flowRibbonDefinition: ChartDefinition<'FlowRibbon'> = {
  type: 'FlowRibbon',
  name: '流带图',
  use: '两集合往来、起点终点对照、迁移关系',
  fields: 'items 的 label 为起点、group 为终点、value 为流量',
  dataShape: 'items',
  render,
};
