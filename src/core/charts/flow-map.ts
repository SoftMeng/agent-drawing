import type { ChartContext, ChartDefinition } from './definition.js';
import { renderArrow } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 迁徙流向图：左侧起点 → 右侧终点，线宽表示流量。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const origins = [...new Set(items.map((item) => item.label.trim()))];
  const destinations = [...new Set(items.map((item) => item.group?.trim() || '目标'))];
  const plot = { x: ctx.area.x + 110, y: ctx.area.y + 30, width: ctx.area.width - 220, height: ctx.area.height - 70 };
  const max = Math.max(...items.map((item) => item.value ?? 0), 1);
  const yOf = (list: string[], name: string) => {
    const index = list.indexOf(name);
    return plot.y + (plot.height * (index + 0.5)) / list.length;
  };
  const parts: string[] = [];

  items.forEach((item, index) => {
    const x1 = plot.x;
    const x2 = plot.x + plot.width;
    const y1 = yOf(origins, item.label.trim());
    const y2 = yOf(destinations, item.group?.trim() || '目标');
    const weight = (item.value ?? 0) / max;
    parts.push(
      renderArrow({
        x1,
        y1,
        x2,
        y2,
        color: familyOf(ctx.color(index % 6)).accent,
        strokeWidth: 1 + weight * 5,
        handDrawn: options.isHandDrawn,
        seed: options.seed + index,
        opacity: 0.75,
      }),
    );
  });

  origins.forEach((origin) => {
    parts.push(
      renderDot({ cx: plot.x, cy: yOf(origins, origin), r: 5, fill: DIAGRAM.groupInk }),
      renderTextBlock({
        lines: [truncateText(origin, 90, FONT.archItemMin)],
        x: plot.x - 12,
        y: yOf(origins, origin) + 4,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'end',
      }),
    );
  });

  destinations.forEach((destination) => {
    parts.push(
      renderDot({ cx: plot.x + plot.width, cy: yOf(destinations, destination), r: 5, fill: DIAGRAM.groupInk }),
      renderTextBlock({
        lines: [truncateText(destination, 90, FONT.archItemMin)],
        x: plot.x + plot.width + 12,
        y: yOf(destinations, destination) + 4,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
      }),
    );
  });

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const flowMapDefinition: ChartDefinition<'FlowMap'> = {
  type: 'FlowMap',
  name: '流向图',
  use: '人口迁徙、货物流向、转化路径',
  fields: 'items 的 label 为起点、group 为终点、value 为流量',
  dataShape: 'items',
  render,
};
