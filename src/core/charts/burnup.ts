import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderLegend } from './legend-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 燃起图：范围线是总盘子，完成线是已交付，两线之间就是要追赶的空隙。
 * 与燃尽图相反方向读：向上逼近范围线就是健康。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const dates: string[] = [];
  const series = new Map<string, Map<string, number>>();
  for (const item of items) {
    const date = item.label.trim();
    const name = item.group?.trim() || '已完成';
    if (!dates.includes(date)) dates.push(date);
    if (!series.has(name)) series.set(name, new Map());
    series.get(name)!.set(date, item.value!);
  }

  const scopeName = series.has('范围') ? '范围' : [...series.keys()][0]!;
  const doneName = [...series.keys()].find((name) => name !== scopeName) ?? scopeName;
  const values = items.map((item) => item.value!);
  const scale = niceScale(0, Math.max(...values));
  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const legendHeight = 34;
  const plot = {
    x: ctx.area.x,
    y: ctx.area.y + legendHeight,
    width: ctx.area.width,
    height: ctx.area.height - legendHeight - FONT.axisLabel * 2.4,
  };
  const stepX = plot.width / Math.max(1, dates.length - 1);
  const xOf = (index: number) => plot.x + stepX * index;
  const span = scale.max - scale.min || 1;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scale.min) / span);

  const parts: string[] = [
    ctx.title(),
    renderLegend(
      [
        { label: scopeName, color: theme.mutedColor },
        { label: doneName, color: theme.primaryColor },
      ],
      { x: ctx.area.x, y: ctx.area.y - 22, font, ink: theme.mutedColor, metrics: ctx.metrics },
    ),
    renderValueAxis(scale, plot, style),
  ];

  const lineOf = (name: string) => {
    const points = dates.map((date, index) => ({
      x: xOf(index),
      y: yOf(series.get(name)?.get(date) ?? 0),
    }));
    return points.length > 0 ? points : [];
  };

  const scope = lineOf(scopeName);
  const done = lineOf(doneName);
  if (scope.length > 0 && done.length > 0) {
    // 范围与完成之间填一层：剩余工作量
    parts.push(
      renderPolygon({
        points: [...scope, ...[...done].reverse()],
        fill: theme.primaryColor,
        stroke: 'none',
        opacity: 0.1,
      }),
    );
    parts.push(
      renderPolyline(scope, {
        color: theme.mutedColor,
        strokeWidth: 2,
        handDrawn: options.isHandDrawn,
        seed: options.seed,
      }),
    );
    parts.push(
      renderPolyline(done, {
        color: theme.primaryColor,
        strokeWidth: 2.6,
        handDrawn: options.isHandDrawn,
        seed: options.seed + 1,
      }),
    );
  }

  dates.forEach((date, index) => {
    if (dates.length > 10 && index % 2 === 1) return;
    parts.push(
      renderTextBlock({
        lines: [date],
        x: xOf(index),
        y: plot.y + plot.height + FONT.axisLabel * 1.5,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'middle',
        opacity: 0.78,
      }),
    );
  });

  return parts.join('');
}

export const burnupDefinition: ChartDefinition<'Burnup'> = {
  type: 'Burnup',
  name: '燃起图',
  use: '交付进度、范围与完成差距、项目节奏',
  fields: 'items 的 label 为日期、group 为系列（范围 / 已完成）、value 为数量',
  dataShape: 'items',
  render,
};
