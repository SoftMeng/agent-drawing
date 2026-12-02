import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { flowLayers, type FlowSeries } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 流带：贴底堆叠的时间序列，每层右端标出当期数值。
 * 比折线多一层构成，比堆叠柱少一层噪声。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const times: string[] = [];
  const names: string[] = [];
  for (const item of items) {
    if (!times.includes(item.label)) times.push(item.label);
    const name = item.group?.trim() || '数值';
    if (!names.includes(name)) names.push(name);
  }
  const values = new Map<string, number[]>();
  for (const name of names) values.set(name, new Array(times.length).fill(0));
  for (const item of items) {
    const name = item.group?.trim() || '数值';
    const index = times.indexOf(item.label);
    if (index >= 0) values.get(name)![index] = item.value!;
  }

  const series: FlowSeries[] = names.map((name) => ({ name, values: values.get(name)! }));
  const labelBand = FONT.archItem * 2;
  const layers = flowLayers(series, { x: ctx.area.x, y: ctx.area.y + labelBand, width: ctx.area.width, height: ctx.area.height - labelBand }, {
    mode: 'zero',
  });

  const parts: string[] = [ctx.title()];

  layers.forEach((layer, index) => {
    parts.push(
      renderPolygon({
        points: layer.points,
        fill: ctx.color(index % 6),
        stroke: theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.88,
      }),
    );
  });

  // 末端标出每层的当期值：带宽够才写，否则宁可留白
  const lastIndex = times.length - 1;
  layers.forEach((layer, index) => {
    const value = series[index]!.values[lastIndex] ?? 0;
    const end = layer.top[layer.top.length - 1];
    const endBottom = layer.bottom[layer.bottom.length - 1];
    if (!end || !endBottom) return;
    if (end.y - endBottom.y < FONT.archItem * 1.6) return;
    parts.push(
      renderTextBlock({
        lines: [String(Math.round(value))],
        x: end.x - 10,
        y: (end.y + endBottom.y) / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.markInk,
        anchor: 'end',
        weight: 700,
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: [truncateText(names.map((name) => name).join(' · '), ctx.area.width * 0.6, FONT.archItem)],
      x: ctx.area.x,
      y: ctx.area.y + labelBand - 8,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      opacity: 0.85,
    }),
    renderTextBlock({
      lines: [times[times.length - 1] ?? ''],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + labelBand - 8,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      opacity: 0.85,
    }),
  );

  return parts.join('');
}

export const flowStreamDefinition: ChartDefinition<'FlowStream'> = {
  type: 'FlowStream',
  name: '流带图',
  use: '构成趋势、堆叠时序、分层读数',
  fields: 'items 的 label 为时间点、group 为系列名、value 为数值',
  dataShape: 'items',
  render,
};
