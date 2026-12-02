import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { renderPolygon } from '../primitives/polygon.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 粉丝增长：累计粉丝面积线，净增下滑的点标红。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length < 2) return '';

  const totals = items.map((item) => item.value ?? 0);
  const scale = niceScale(Math.min(...totals), Math.max(...totals));
  const style: AxisStyle = {
    font: options.font,
    line: DIAGRAM.connector,
    ink: DIAGRAM.cardDescInk,
    labelSize: FONT.axisLabel,
  };
  const plot = plotFrame(ctx.area, 56, FONT.axisLabel * 2.4);
  const step = plot.width / (items.length - 1);
  const span = scale.max - scale.min || 1;
  const points = items.map((item, index) => ({
    x: plot.x + step * index,
    y: plot.y + plot.height * (1 - ((item.value ?? 0) - scale.min) / span),
  }));
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, style),
    renderPolygon({
      points: [{ x: points[0]!.x, y: plot.y + plot.height }, ...points, { x: points.at(-1)!.x, y: plot.y + plot.height }],
      fill: color,
      opacity: 0.14,
    }),
    renderPolyline(points, { color, strokeWidth: 2.2, handDrawn: options.isHandDrawn, seed: options.seed }),
  ];

  items.forEach((item, index) => {
    if (index === 0) return;
    const net = item.secondary;
    if (net === undefined) return;
    const dropped = net < 0;
    parts.push(
      renderDot({
        cx: points[index]!.x,
        cy: points[index]!.y,
        r: dropped ? 5 : 3.5,
        fill: dropped ? options.theme.dangerColor : color,
        stroke: DIAGRAM.cardFill,
        strokeWidth: 1.5,
      }),
    );
    if (dropped || Math.abs(net) >= Math.max(...items.map((candidate) => Math.abs(candidate.secondary ?? 0))) * 0.8) {
      parts.push(
        renderTextBlock({
          lines: [`${net > 0 ? '+' : ''}${net}`],
          x: points[index]!.x,
          y: points[index]!.y - 12,
          fontSize: FONT.archItemMin,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: dropped ? options.theme.dangerColor : DIAGRAM.groupInk,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
  });

  parts.push(
    renderCategoryAxis(
      points.map((point) => point.x),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const followerGrowthDefinition: ChartDefinition<'FollowerGrowth'> = {
  type: 'FollowerGrowth',
  name: '粉丝增长图',
  use: '账号增长复盘、掉粉预警、活动效果评估',
  fields: 'items 的 label 为日期、value 为累计粉丝数、secondary 为当日净增（负数为掉粉）',
  dataShape: 'items',
  render,
};
