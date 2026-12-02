import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { renderDot } from '../primitives/mark.js';
import { shapePath } from '../shape/paths.js';
import { niceScale, plotFrame, renderCategoryAxis, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 成绩分布：分数段直方图，颜色随等级档位区分。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim() && typeof item.value === 'number');
  if (items.length === 0) return '';

  const scale = niceScale(0, Math.max(...items.map((item) => item.value ?? 0)));
  const style: AxisStyle = {
    font: options.font,
    line: DIAGRAM.connector,
    ink: DIAGRAM.cardDescInk,
    labelSize: FONT.axisLabel,
  };
  const plot = plotFrame(ctx.area, 48, FONT.axisLabel * 2.4);
  const slot = plot.width / items.length;
  const barWidth = Math.max(12, slot * 0.6);
  const span = scale.max - scale.min || 1;
  const parts: string[] = [ctx.title(), renderValueAxis(scale, plot, style)];

  const bands = [...new Set(items.map((item) => item.description?.trim() || '成绩'))];

  items.forEach((item, index) => {
    const band = item.description?.trim() || '成绩';
    const bandIndex = bands.indexOf(band);
    const height = plot.height * ((item.value ?? 0) / span);
    const x = plot.x + slot * (index + 0.5) - barWidth / 2;
    const color = familyOf(ctx.color(bandIndex % 6)).accent;

    parts.push(
      renderSurface({
        path: shapePath('rect', barWidth, height, options.seed + index, options.isHandDrawn, 6),
        x,
        y: plot.y + plot.height - height,
        fill: color,
        opacity: 0.9,
      }),
      renderTextBlock({
        lines: [`${item.value}`],
        x: x + barWidth / 2,
        y: plot.y + plot.height - height - 8,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  bands.forEach((band, index) => {
    const x = plot.x + plot.width - bands.length * 88 + index * 88;
    parts.push(
      renderDot({ cx: x + 5, cy: plot.y + 8, r: 5, fill: familyOf(ctx.color(index % 6)).accent }),
      renderTextBlock({
        lines: [band],
        x: x + 16,
        y: plot.y + 12,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      items.map((_, index) => plot.x + slot * (index + 0.5)),
      items.map((item) => item.label),
      plot,
      style,
    ),
  );

  return parts.join('');
}

export const gradeDistributionDefinition: ChartDefinition<'GradeDistribution'> = {
  type: 'GradeDistribution',
  name: '成绩分布图',
  use: '考试分数段统计、班级学情分析、讲评依据',
  fields: 'items 的 label 为分数段、value 为人数、description 为等级（如 待及格 / 及格 / 良好 / 优秀）',
  dataShape: 'items',
  render,
};
