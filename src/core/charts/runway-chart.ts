import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, plotFrame, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 现金跑道：现金余额逐月递减，标注耗尽时点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const values = items.map((item) => item.value!);
  const scale = niceScale(0, Math.max(...values));
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const points = values.map((value, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - (value - scale.min) / span),
  }));
  const color = familyOf(ctx.color(0)).accent;
  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderPolyline([{ x: plot.x, y: plot.y + plot.height }, { x: plot.x + plot.width, y: plot.y + plot.height }], { color: DIAGRAM.connector, strokeWidth: 1, dash: '4 4', handDrawn: options.isHandDrawn, seed: options.seed }),
    renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
    ...points.map((point) => renderDot({ cx: point.x, cy: point.y, r: 3.4, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.4 })),
  ];

  const burn = (values[0]! - values.at(-1)!) / (items.length - 1);
  if (burn > 0) {
    const months = Math.floor(values.at(-1)! / burn);
    parts.push(
      renderTextBlock({
        lines: [`按当前消耗，约 ${months} 个月后耗尽`],
        x: plot.x + plot.width,
        y: plot.y + FONT.axisLabel,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: options.theme.dangerColor,
        anchor: 'end',
        weight: 600,
      }),
    );
  }

  return parts.join('');
}

export const runwayChartDefinition: ChartDefinition<'RunwayChart'> = {
  type: 'RunwayChart',
  name: '现金跑道图',
  use: '现金余额消耗、资金跑道、烧钱节奏推演',
  fields: 'items 的 label 为月份、value 为期末现金余额',
  dataShape: 'items',
  render,
};
