import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { smoothPoints } from './flow-kit.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 增长阶段：规模沿 S 曲线爬升，阶段节点标在曲线上。
 * 从 0 到 1 的节奏感，阶段与规模一起看。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 2) return '';

  const { theme, font } = ctx.options;
  const labelBand = FONT.archItem * 2.4;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand;
  const stepX = ctx.area.width / (items.length - 1);
  const maxValue = Math.max(...items.map((item) => item.value!), 1);

  const points = items.map((item, index) => ({
    x: ctx.area.x + stepX * index,
    y: plotTop + plotHeight - (item.value! / maxValue) * plotHeight,
  }));
  const curve = smoothPoints(points, 12);
  const area = [
    ...curve,
    { x: points[points.length - 1]!.x, y: plotTop + plotHeight },
    { x: points[0]!.x, y: plotTop + plotHeight },
  ];

  const parts: string[] = [
    ctx.title(),
    renderPolygon({
      points: area,
      fill: theme.primaryColor,
      stroke: 'none',
      opacity: 0.12,
    }),
    renderPolyline(curve, {
      color: theme.primaryColor,
      strokeWidth: 2.8,
      handDrawn: ctx.options.isHandDrawn,
      seed: ctx.options.seed,
    }),
  ];

  items.forEach((item, index) => {
    const point = points[index]!;
    parts.push(
      renderDot({
        cx: point.x,
        cy: point.y,
        r: 5,
        fill: theme.primaryColor,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
      renderTextBlock({
        lines: [truncateText(item.label, 110, FONT.archItem)],
        x: point.x,
        y: ctx.area.y + FONT.archItem,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: theme.backgroundColor,
      }),
      renderTextBlock({
        lines: [String(Math.round(item.value!))],
        x: point.x,
        // 曲线高位时读数落到点下方，避开顶部阶段名
        y: point.y - 14 < plotTop ? point.y + 20 : point.y - 14,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 700,
        halo: theme.backgroundColor,
      }),
    );
  });

  return parts.join('');
}

export const growthStageDefinition: ChartDefinition<'GrowthStage'> = {
  type: 'GrowthStage',
  name: '增长阶段',
  use: 'S 曲线、增长阶段、规模爬坡',
  fields: 'items 的 label 为阶段、value 为规模',
  dataShape: 'items',
  render,
};
