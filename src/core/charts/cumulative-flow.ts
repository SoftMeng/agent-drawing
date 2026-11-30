import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { formatTick, niceScale, renderValueAxis, type AxisStyle } from './axis-kit.js';
import { renderLegend } from './legend-kit.js';
import { FONT } from '../design/tokens.js';

/**
 * 累计流量图：每个状态一层，层厚是在该状态的事项数。
 * 带宽在涨说明堆积，在收窄说明流转顺畅 —— WIP 一眼可见。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const dates: string[] = [];
  const states: string[] = [];
  const cell = new Map<string, number>();
  for (const item of items) {
    const date = item.label.trim();
    const state = item.group?.trim() || '进行中';
    if (!dates.includes(date)) dates.push(date);
    if (!states.includes(state)) states.push(state);
    cell.set(`${state}@${date}`, item.value!);
  }
  if (dates.length === 0) return '';

  const totals = dates.map((date) =>
    states.reduce((sum, state) => sum + (cell.get(`${state}@${date}`) ?? 0), 0),
  );
  const scale = niceScale(0, Math.max(...totals));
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
      states.map((state, index) => ({ label: state, color: ctx.color(index % 6) })),
      { x: ctx.area.x, y: ctx.area.y - 22, font, ink: theme.mutedColor, metrics: ctx.metrics },
    ),
    renderValueAxis(scale, plot, style),
  ];

  // 自底向上逐层堆叠：每层是从累计下沿到上沿的一条带
  const lower = dates.map(() => 0);
  states.forEach((state, stateIndex) => {
    const color = ctx.color(stateIndex % 6);
    const upper = dates.map((date) => lower[dates.indexOf(date)]! + (cell.get(`${state}@${date}`) ?? 0));
    parts.push(
      renderPolygon({
        points: [
          ...dates.map((date, index) => ({ x: xOf(index), y: yOf(upper[index]!) })),
          ...dates
            .map((_, index) => ({ x: xOf(dates.length - 1 - index), y: yOf(lower[dates.length - 1 - index]!) })),
        ],
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.2,
        opacity: 0.8,
      }),
    );
    for (const index of dates.keys()) lower[index] = upper[index]!;
  });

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

export const cumulativeFlowDefinition: ChartDefinition<'CumulativeFlow'> = {
  type: 'CumulativeFlow',
  name: '累计流量图',
  use: '看板流转、WIP 堆积、交付节奏健康度',
  fields: 'items 的 label 为日期、group 为状态、value 为数量',
  dataShape: 'items',
  render,
};
