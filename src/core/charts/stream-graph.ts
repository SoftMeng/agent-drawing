import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { renderLegend } from './legend-kit.js';
import { flowLayers, type FlowSeries } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/**
 * 主题流图：多条系列随时间堆叠流动，整体轮廓居中对称。
 * 「什么在涨、什么在退」一眼可见。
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
  const labelBand = FONT.archItem * 2.2;
  const layers = flowLayers(series, { x: ctx.area.x, y: ctx.area.y + labelBand, width: ctx.area.width, height: ctx.area.height - labelBand }, {
    mode: 'silhouette',
  });

  const parts: string[] = [ctx.title()];

  layers.forEach((layer, index) => {
    parts.push(
      renderPolygon({
        points: layer.points,
        fill: ctx.color(index % 6),
        stroke: theme.backgroundColor,
        strokeWidth: 1,
        opacity: 0.85,
      }),
    );
  });

  // 末端标签：每条系列在右侧收口处标名
  layers.forEach((layer, index) => {
    const end = layer.top[layer.top.length - 1];
    if (!end) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(layer.name, 90, FONT.archItem)],
        x: end.x + 8,
        y: end.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
        halo: theme.backgroundColor,
      }),
    );
  });

  // 时间轴：首尾各标一个刻度，避免拥挤
  parts.push(
    renderTextBlock({
      lines: [times[0] ?? ''],
      x: ctx.area.x,
      y: ctx.area.y + ctx.area.height - 6,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'start',
      opacity: 0.8,
    }),
    renderTextBlock({
      lines: [times[times.length - 1] ?? ''],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + ctx.area.height - 6,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      opacity: 0.8,
    }),
    renderLegend(
      names.map((name, index) => ({ label: name, color: ctx.color(index % 6) })),
      { x: ctx.area.x, y: ctx.area.y + labelBand - 6, font, ink: DIAGRAM.groupInk, metrics: ctx.metrics },
    ),
  );

  return parts.join('');
}

export const streamGraphDefinition: ChartDefinition<'StreamGraph'> = {
  type: 'StreamGraph',
  name: '主题流图',
  use: '时间序列构成、增减趋势、构成变化',
  fields: 'items 的 label 为时间点、group 为系列名、value 为数值',
  dataShape: 'items',
  render,
};
