import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 关联矩阵：行列都是节点，格子里是关系强度。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const graph = data.graphData;
  const nodes = graph?.nodes ?? data.items.map((item) => ({ id: item.id, label: item.label }));
  const edges = graph?.edges ?? [];
  if (nodes.length === 0) return '';

  const { theme, font } = options;
  const strength = new Map<string, number>();
  let max = 0;
  for (const edge of edges) {
    const value = typeof edge.value === 'number' && Number.isFinite(edge.value) ? edge.value : 1;
    strength.set(`${edge.from}->${edge.to}`, value);
    strength.set(`${edge.to}->${edge.from}`, value);
    max = Math.max(max, value);
  }

  const layout = layoutMatrix({
    rows: nodes.map((row) =>
      nodes.map((column) => ({
        id: `${row.id}|${column.id}`,
        label: '',
        items: [
          {
            id: `${row.id}->${column.id}`,
            label: String(strength.get(`${row.id}->${column.id}`) ?? 0),
          },
        ],
      })),
    ),
    area: ctx.area,
    spacing: densityFactor(hints),
    headerHeight: 96,
    labelColumn: 96,
  });

  const parts: string[] = [ctx.title()];

  for (const group of layout.groups) {
    const [rowId = '', columnId = ''] = group.id.split('|');
    const value = strength.get(`${rowId}->${columnId}`) ?? 0;
    const ratio = max > 0 ? value / max : 0;
    const color = ctx.color(nodes.findIndex((node) => node.id === rowId) % 6);
    const self = rowId === columnId;

    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: 4,
        fill: self ? DIAGRAM.groupFill : tint(color, 0.92 - ratio * 0.72),
        stroke: self ? DIAGRAM.groupStroke : tint(color, 0.55),
        strokeWidth: 1,
      }),
    );

    if (value > 0 && !self) {
      parts.push(
        renderTextBlock({
          lines: [String(value)],
          x: group.box.x + group.box.width / 2,
          y: group.box.y + group.box.height / 2 + FONT.axisLabel * 0.34,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
  }

  // 列名写在表头，行名写在左侧
  nodes.forEach((node) => {
    const column = layout.groups.find((group) => group.id.endsWith(`|${node.id}`));
    if (column) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(node.label, 80, FONT.archItem)],
          x: column.box.x + column.box.width / 2,
          y: ctx.area.y + 84,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.zoneInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
    const row = layout.groups.find((group) => group.id.startsWith(`${node.id}|`));
    if (row) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(node.label, 80, FONT.archItem)],
          x: ctx.area.x + 84,
          y: row.box.y + row.box.height / 2 + FONT.archItem * 0.34,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'end',
          weight: 600,
        }),
      );
    }
  });

  return parts.join('');
}

export const networkMatrixDefinition: ChartDefinition<'NetworkMatrix'> = {
  type: 'NetworkMatrix',
  name: '关联矩阵',
  use: '两两关系强度、依赖热力、矩阵对比',
  fields: 'graphData 节点与带 value 的关系',
  dataShape: 'graph',
  render,
};
