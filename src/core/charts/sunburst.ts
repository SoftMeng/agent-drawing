import type { ChartContext, ChartDefinition } from './definition.js';
import { renderBand, renderSector } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { arcMidPoint } from '../shape/arc.js';
import { tint } from '../util/color.js';
import { FONT } from '../design/tokens.js';
import { layoutSunburst } from '../layout/engines/index.js';
import { spacingFor } from '../layout/spacing.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 旭日图：中心是根，每一圈是一层子级。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { theme, font } = options;

  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const layout = layoutSunburst({
    nodes: items.map((item) => ({
      id: item.id,
      label: item.label,
      parentId: item.parentId,
      value: item.value,
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
  });

  const body: string[] = [];
  const labels: string[] = [];
  const byId = new Map(items.map((item) => [item.id, item]));

  for (const [index, node] of layout.nodes.entries()) {
    if (!node.arc) continue;
    const item = byId.get(node.id);
    const color = ctx.color(index % 6);

    if (node.arc.r0 === 0) {
      body.push(
        renderBand({
          x: node.arc.cx - node.arc.r1,
          y: node.arc.cy - node.arc.r1,
          width: node.arc.r1 * 2,
          height: node.arc.r1 * 2,
          radius: node.arc.r1,
          fill: DIAGRAM.markHalo,
          stroke: tint(color, 0.3),
          strokeWidth: 1.5,
        }),
      );
    } else {
      body.push(
        renderSector({
          arc: node.arc,
          fill: color,
          stroke: theme.backgroundColor,
          strokeWidth: 1.5,
        }),
      );
    }

    if (!item) continue;
    if (node.arc.r0 === 0) continue;
    const mid = arcMidPoint(node.arc);
    const band = node.arc.r1 - node.arc.r0;
    const arcWidth = (node.arc.a1 - node.arc.a0) * ((node.arc.r0 + node.arc.r1) / 2);
    const em = ctx.metrics.width(item.label, 100) / 100;
    const fontSize = Math.max(
      10,
      Math.min(FONT.archItem, band * 0.42, em > 0 ? (arcWidth - 10) / em : FONT.archItem),
    );
    labels.push(
      renderTextBlock({
        lines: [item.label],
        x: mid.x,
        y: mid.y + fontSize * 0.36,
        fontSize,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  // 中心圆：只有当它本身就是一条真实条目时才写字（多根时中心留白）
  const hub = layout.nodes.find((node) => node.arc?.r0 === 0);
  const hubItem = hub ? byId.get(hub.id) : undefined;
  if (hub && hubItem) {
    labels.push(
      renderTextBlock({
        lines: [hubItem.label],
        x: hub.arc!.cx,
        y: hub.arc!.cy + FONT.archGroup * 0.36,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        weight: 700,
      }),
    );
  }

  return `${ctx.title()}<g transform="translate(${ctx.area.x}, ${ctx.area.y})">${body.join('')}${labels.join('')}</g>`;
}

export const sunburstDefinition: ChartDefinition<'Sunburst'> = {
  type: 'Sunburst',
  name: '旭日图',
  use: '层级构成、辐射式分类、占比层级',
  fields: 'items[].parentId',
  dataShape: 'items',
  render,
};
