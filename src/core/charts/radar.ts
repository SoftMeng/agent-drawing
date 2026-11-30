import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { measureText } from '../text/metrics.js';
import { niceScale } from './axis-kit.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 雷达图：多个维度上的同一指标轮廓。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length < 3) return '';

  const { theme, font } = options;
  const values = items.map((item) => item.value!);
  const scale = niceScale(Math.min(...values, 0), Math.max(...values));
  const center = { x: ctx.area.x + ctx.area.width / 2, y: ctx.area.y + ctx.area.height / 2 };
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - FONT.axisLabel * 3;
  const span = scale.max - scale.min || 1;

  const angleOf = (index: number) => (index / items.length) * Math.PI * 2 - Math.PI / 2;
  const pointAt = (index: number, value: number) => {
    const angle = angleOf(index);
    const r = radius * ((value - scale.min) / span);
    return { x: center.x + Math.cos(angle) * r, y: center.y + Math.sin(angle) * r };
  };

  const parts: string[] = [ctx.title()];

  // 网格环
  for (const ratio of [0.25, 0.5, 0.75, 1]) {
    parts.push(
      renderPolygon({
        points: items.map((_, index) => {
          const angle = angleOf(index);
          return { x: center.x + Math.cos(angle) * radius * ratio, y: center.y + Math.sin(angle) * radius * ratio };
        }),
        fill: 'none',
        stroke: theme.primaryColor,
        strokeWidth: 1,
        opacity: 0.16,
      }),
    );
  }

  parts.push(
    renderPolygon({
      points: items.map((item, index) => pointAt(index, item.value!)),
      fill: theme.primaryColor,
      opacity: 0.18,
      stroke: theme.primaryColor,
      strokeWidth: 2,
    }),
  );

  items.forEach((item, index) => {
    const angle = angleOf(index);
    const labelRadius = radius + FONT.axisLabel * 2;
    const x = center.x + Math.cos(angle) * labelRadius;
    const y = center.y + Math.sin(angle) * labelRadius;
    parts.push(
      renderTextBlock({
        lines: [item.label],
        x,
        y: y + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: Math.abs(Math.cos(angle)) < 0.3 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end',
      }),
    );
  });

  return parts.join('');
}

export const radarDefinition: ChartDefinition<'Radar'> = {
  type: 'Radar',
  name: '雷达图',
  use: '同一主体在多个维度上的能力轮廓',
  fields: 'items 携带 value 数值',
  dataShape: 'items',
  render,
};
