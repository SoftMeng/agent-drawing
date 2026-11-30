import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { renderLegend } from './legend-kit.js';
import { flowLayers, type FlowSeries } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 河流图：流带沿波浪基线流动，厚度即量。
 * 像河流一样读构成变化，方向感更强。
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
    mode: 'river',
    amplitude: ctx.area.height * 0.09,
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

  parts.push(
    renderLegend(
      names.map((name, index) => ({ label: name, color: ctx.color(index % 6) })),
      { x: ctx.area.x, y: ctx.area.y + labelBand - 6, font, ink: DIAGRAM.groupInk, metrics: ctx.metrics },
    ),
    renderTextBlock({
      lines: [`${times[0] ?? ''} → ${times[times.length - 1] ?? ''}`],
      x: ctx.area.x + ctx.area.width,
      y: ctx.area.y + labelBand - 6,
      fontSize: FONT.archItem,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: DIAGRAM.groupInk,
      anchor: 'end',
      opacity: 0.8,
    }),
  );

  return parts.join('');
}

export const riverFlowDefinition: ChartDefinition<'RiverFlow'> = {
  type: 'RiverFlow',
  name: '河流图',
  use: '流动构成、时间流向、趋势叙事',
  fields: 'items 的 label 为时间点、group 为系列名、value 为数值',
  dataShape: 'items',
  render,
};
