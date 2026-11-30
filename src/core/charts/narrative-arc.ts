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
 * 叙事弧：故事张力随阶段起伏，一条曲线把节奏画出来。
 * 剧本脉络、用户旅程、品牌叙事都能用。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 2) return '';

  const { theme, font } = ctx.options;
  const labelBand = FONT.archItem * 2.6;
  const plotTop = ctx.area.y + labelBand;
  const plotHeight = ctx.area.height - labelBand;
  const stepX = items.length > 1 ? ctx.area.width / (items.length - 1) : 0;

  const values = items.map((item) => item.value!);
  const maxValue = Math.max(...values);
  const minValue = Math.min(...values, 0);
  const span = Math.max(maxValue - minValue, 1e-9);

  const points = items.map((item, index) => ({
    x: ctx.area.x + stepX * index,
    y: plotTop + plotHeight - ((item.value! - minValue) / span) * plotHeight,
  }));
  const curve = smoothPoints(points, 10);

  // 面积填充：曲线到基线之间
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
      strokeWidth: 2.6,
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
    );
  });

  return parts.join('');
}

export const narrativeArcDefinition: ChartDefinition<'NarrativeArc'> = {
  type: 'NarrativeArc',
  name: '叙事弧',
  use: '故事节奏、旅程张力、阶段起伏',
  fields: 'items 的 label 为阶段、value 为强度',
  dataShape: 'items',
  render,
};
