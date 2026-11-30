import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPanel } from '../primitives/band.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick } from './axis-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

const ROW = 36;
const INDENT = 24;
const HEADERS = ['名称', '数值', '占比'];

/**
 * 树形表格：第一列是带缩进的层级，后面是数值与占比列。
 * 「既要看结构，又要对数字」的时候，表格比图形更诚实。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const childrenOf = new Map<string, string[]>();
  const roots: string[] = [];
  for (const item of items) {
    if (item.parentId && items.some((entry) => entry.id === item.parentId)) {
      childrenOf.set(item.parentId, [...(childrenOf.get(item.parentId) ?? []), item.id]);
    } else {
      roots.push(item.id);
    }
  }
  const byId = new Map(items.map((item) => [item.id, item]));

  const rows: { id: string; depth: number }[] = [];
  const walk = (id: string, depth: number) => {
    rows.push({ id, depth });
    for (const child of childrenOf.get(id) ?? []) walk(child, depth + 1);
  };
  for (const root of roots) walk(root, 0);

  const leafValue = (id: string): number => {
    const item = byId.get(id)!;
    if (typeof item.value === 'number') return item.value;
    return (childrenOf.get(id) ?? []).reduce((sum, child) => sum + leafValue(child), 0);
  };
  const total = roots.reduce((sum, root) => sum + leafValue(root), 0) || 1;

  const headerHeight = FONT.tableHead * 2.2;
  const rowHeight = Math.min(ROW, (ctx.area.height - headerHeight) / Math.max(1, rows.length));
  const originY = ctx.area.y + headerHeight;
  const valueColumn = Math.max(96, ctx.metrics.width(HEADERS[1]!, FONT.tableHead) + 40);
  const shareColumn = Math.max(96, ctx.metrics.width(HEADERS[2]!, FONT.tableHead) + 40);
  const nameWidth = ctx.area.width - valueColumn - shareColumn;
  const valueX = ctx.area.x + nameWidth + valueColumn / 2;
  const shareX = ctx.area.x + nameWidth + valueColumn + shareColumn / 2;

  const parts: string[] = [ctx.title()];

  // 表头
  parts.push(
    renderTextBlock({
      lines: [HEADERS[0]!],
      x: ctx.area.x + 14,
      y: ctx.area.y + headerHeight / 2 + FONT.tableHead * 0.36,
      fontSize: FONT.tableHead,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'start',
      weight: 700,
    }),
    renderTextBlock({
      lines: [HEADERS[1]!],
      x: valueX,
      y: ctx.area.y + headerHeight / 2 + FONT.tableHead * 0.36,
      fontSize: FONT.tableHead,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderTextBlock({
      lines: [HEADERS[2]!],
      x: shareX,
      y: ctx.area.y + headerHeight / 2 + FONT.tableHead * 0.36,
      fontSize: FONT.tableHead,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.cardInk,
      anchor: 'middle',
      weight: 700,
    }),
    renderLine({
      x1: ctx.area.x,
      y1: ctx.area.y + headerHeight,
      x2: ctx.area.x + ctx.area.width,
      y2: ctx.area.y + headerHeight,
      color: DIAGRAM.cardStroke,
      strokeWidth: 1,
      opacity: 0.9,
    }),
  );

  rows.forEach((row, index) => {
    const item = byId.get(row.id)!;
    const y = originY + rowHeight * index + rowHeight / 2;
    const value = leafValue(row.id);
    const share = Math.round((value / total) * 100);
    const x = ctx.area.x + 14 + row.depth * INDENT;

    if (index % 2 === 1) {
      parts.push(
        renderPanel({
          x: ctx.area.x,
          y: y - rowHeight / 2,
          width: ctx.area.width,
          height: rowHeight,
          radius: 0,
          fill: DIAGRAM.groupFill,
          stroke: 'none',
          opacity: 0.6,
          handDrawn: false,
          seed: 0,
        }),
      );
    }

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, nameWidth - x - 20, FONT.archItem)],
        x,
        y: y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: row.depth === 0 ? DIAGRAM.zoneInk : DIAGRAM.cardInk,
        anchor: 'start',
        weight: row.depth === 0 ? 700 : 500,
      }),
      renderTextBlock({
        lines: [formatTick(value)],
        x: valueX,
        y: y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 500,
      }),
      renderTextBlock({
        lines: [`${share}%`],
        x: shareX,
        y: y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.85,
      }),
    );
  });

  return parts.join('');
}

export const treeTableDefinition: ChartDefinition<'TreeTable'> = {
  type: 'TreeTable',
  name: '树形表格',
  use: '层级清单与数值对照、预算科目、目录汇总',
  fields: 'items 的 label 为名称、parentId 为上级、value 为数值（父级可缺省求和）',
  dataShape: 'items',
  render,
};
