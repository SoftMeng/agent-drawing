import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import type { Rect } from '../util/geometry.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 状态趋势：多队积分随轮次的折线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const teams = [...new Set(items.map((item) => item.group?.trim() || '队伍'))];
  const rounds = [...new Set(items.map((item) => item.label.trim()))];
  const valueOf = new Map<string, number>();
  for (const item of items) {
    valueOf.set(`${item.group?.trim() || '队伍'}|${item.label.trim()}`, item.value ?? 0);
  }
  const values = items.map((item) => item.value ?? 0);
  const scale = niceScale(Math.min(...values) - 1, Math.max(...values) + 1);
  const style: AxisStyle = { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel };
  const legendH = teams.length > 1 ? 26 : 0;
  const plotArea: Rect = { x: ctx.area.x, y: ctx.area.y + legendH, width: ctx.area.width, height: ctx.area.height - legendH };
  const plot = plotFrame(plotArea, 52, FONT.axisLabel * 2.4);
  const step = plot.width / Math.max(1, rounds.length - 1);
  const span = scale.max - scale.min || 1;
  const xOf = (round: string) => plot.x + step * rounds.indexOf(round);
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderCategoryAxis(rounds.map((round) => xOf(round)), rounds, plot, style),
  ];

  teams.forEach((team, index) => {
    const color = familyOf(ctx.color(index % 6)).accent;
    const points = rounds
      .map((round) => ({ round, value: valueOf.get(`${team}|${round}`) }))
      .filter((point) => point.value !== undefined)
      .map((point) => ({ x: xOf(point.round), y: yOf(point.value!) }));
    parts.push(
      renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed + index }),
      ...points.map((point) => renderDot({ cx: point.x, cy: point.y, r: 3.5, fill: color, stroke: DIAGRAM.cardFill, strokeWidth: 1.4 })),
    );
  });

  teams.forEach((team, index) => {
    const x = ctx.area.x + index * 96;
    parts.push(
      renderDot({ cx: x + 5, cy: ctx.area.y + 10, r: 5, fill: familyOf(ctx.color(index % 6)).accent }),
      renderTextBlock({
        lines: [team],
        x: x + 16,
        y: ctx.area.y + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  return parts.join('');
}

export const formTrendDefinition: ChartDefinition<'FormTrend'> = {
  type: 'FormTrend',
  name: '状态趋势图',
  use: '积分走势、状态起伏、赛季对比',
  fields: 'items 的 group 为队伍、label 为轮次、value 为积分或排名分',
  dataShape: 'items',
  render,
};
