import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutBoard } from '../layout/engines/board.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { measureText } from '../text/metrics.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS, clamp } from '../design/tokens.js';

/** KPI 卡：一个大数字撑住版面，说明文字压底。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const layout = layoutBoard({
    lanes: [
      {
        id: 'kpi',
        label: '',
        items: items.map((item) => ({
          id: item.id,
          label: item.label,
          description: item.description,
          minWidth: 0,
          minHeight: 0,
        })),
      },
    ],
    area: ctx.area,
    spacing: densityFactor(hints),
    cardsAlong: 'row',
    laneLabelWidth: 0,
    maxCardHeight: Math.min(ctx.area.height, 300),
    maxCardWidth: 380,
  });

  const cardTop = ctx.area.y + Math.max(0, (ctx.area.height - 300) / 2);
  const parts: string[] = [ctx.title()];

  layout.nodes.forEach((node, index) => {
    const item = items.find((entry) => entry.id === node.id);
    if (!item) return;
    const color = ctx.color(index % 6);
    const value =
      item.metric ?? (typeof item.value === 'number' ? item.value.toLocaleString('zh-CN') : '');

    parts.push(
      renderPanel({
        x: node.box.x,
        y: cardTop + (node.box.y - ctx.area.y),
        width: node.box.width,
        height: node.box.height,
        radius: RADIUS.panel,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1.2,
      }),
    );
    parts.push(
      renderPanel({
        x: node.box.x,
        y: cardTop + (node.box.y - ctx.area.y),
        width: node.box.width,
        height: 6,
        radius: 3,
        fill: color,
        stroke: 'none',
      }),
    );

    // 大数字：按卡宽定字号，保证一行放得下
    const em = value ? measureText(value, 100) / 100 : 0;
    const valueSize = clamp(
      value && em > 0 ? (node.box.width - 40) / em : FONT.nodeLabel,
      26,
      FONT.nodeLabelLarge * 2.4,
    );
    if (value) {
      parts.push(
        renderTextBlock({
          lines: [value],
          x: node.box.x + 20,
          y: cardTop + (node.box.y - ctx.area.y) + node.box.height * 0.46,
          fontSize: valueSize,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.primaryColor,
          anchor: 'start',
          weight: 700,
        }),
      );
    }

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, node.box.width - 40, FONT.archGroup)],
        x: node.box.x + 20,
        y: cardTop + (node.box.y - ctx.area.y) + node.box.height - (item.description ? 40 : 24),
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );

    if (item.description) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.description, node.box.width - 40, FONT.archItem)],
          x: node.box.x + 20,
          y: cardTop + (node.box.y - ctx.area.y) + node.box.height - 18,
          fontSize: FONT.archItem,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.groupInk,
          anchor: 'start',
          opacity: 0.8,
        }),
      );
    }
  });

  return parts.join('');
}

export const kpiCardDefinition: ChartDefinition<'KpiCard'> = {
  type: 'KpiCard',
  name: 'KPI 数字卡',
  use: '核心指标看板、一句话结论、成果汇报',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
