import type { ChartContext, ChartDefinition } from './definition.js';
import { renderPolygon } from '../primitives/polygon.js';
import { renderTextBlock } from '../text/render.js';
import { hexPoints } from '../shape/paths.js';
import { formatTick, niceScale, renderBottomAxis, type AxisStyle } from './axis-kit.js';
import { tint } from '../util/color.js';
import { FONT } from '../design/tokens.js';
import { DIAGRAM } from '../theme/diagram.js';

/** 单位半径下六边形的宽高比：宽 = √3r，高 = 2r。 */
const HEX_W = Math.sqrt(3);
const HEX_H = 2;
/** 相邻两行的垂直间距（1.5r）。 */
const ROW_STEP = 1.5;

/**
 * 六边形分箱图：散点按六边形网格分箱，颜色深浅即密度。
 * 点多到遮盖个体时，仍能看清聚集的位置与疏密。
 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const points = data.items.filter((item) => typeof item.value === 'number');
  if (points.length === 0) return '';

  const { theme, font } = options;
  const radius = 15;
  const width = HEX_W * radius;
  const height = HEX_H * radius;
  const stepY = ROW_STEP * radius;

  const xs = points.map((item) => item.value!);
  const ys = points.map((item) => item.secondary ?? 0);
  const scaleX = niceScale(Math.min(...xs), Math.max(...xs));
  const scaleY = niceScale(Math.min(...ys), Math.max(...ys));

  const plot = {
    x: ctx.area.x,
    y: ctx.area.y + FONT.axisLabel * 1.8,
    width: ctx.area.width,
    height: ctx.area.height - FONT.axisLabel * 3.6,
  };
  const spanX = scaleX.max - scaleX.min || 1;
  const spanY = scaleY.max - scaleY.min || 1;
  const xOf = (value: number) => plot.x + (plot.width * (value - scaleX.min)) / spanX;
  const yOf = (value: number) => plot.y + plot.height * (1 - (value - scaleY.min) / spanY);

  // 分箱：按格宽格高取整，行间错开半格
  const bins = new Map<string, number>();
  for (const item of points) {
    const x = xOf(item.value!);
    const y = yOf(item.secondary ?? 0);
    const col = Math.floor((x - plot.x) / width);
    const row = Math.floor((y - plot.y) / stepY);
    const key = `${col}:${row}`;
    bins.set(key, (bins.get(key) ?? 0) + 1);
  }
  const maxCount = Math.max(...bins.values(), 1);

  const style: AxisStyle = {
    font,
    line: theme.primaryColor,
    ink: theme.mutedColor,
    labelSize: FONT.axisLabel,
  };

  const parts: string[] = [ctx.title()];
  const base = theme.primaryColor;

  for (const [key, count] of bins) {
    const [colText, rowText] = key.split(':');
    const col = Number(colText);
    const row = Number(rowText);
    const cx = plot.x + width * (col + 0.5) + (row % 2 ? width / 2 : 0);
    const cy = plot.y + stepY * row + height / 2;
    const strength = count / maxCount;
    parts.push(
      renderPolygon({
        points: hexPoints(cx, cy, radius - 1.5),
        fill: tint(base, 0.88 - strength * 0.78),
        stroke: tint(base, 0.7),
        strokeWidth: 0.8,
      }),
    );
    // 箱内有多个观测时标出数量：一眼看出哪些格子是热点
    if (count > 1) {
      parts.push(
        renderTextBlock({
          lines: [String(count)],
          x: cx,
          y: cy + FONT.axisLabel * 0.35,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: strength > 0.5 ? DIAGRAM.markInk : theme.mutedColor,
          anchor: 'middle',
          weight: 600,
        }),
      );
    }
  }

  // 纵轴刻度
  for (const tick of scaleY.ticks) {
    parts.push(
      renderTextBlock({
        lines: [formatTick(tick)],
        x: plot.x - 8,
        y: yOf(tick) + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.mutedColor,
        anchor: 'end',
        opacity: 0.62,
      }),
    );
  }
  parts.push(renderBottomAxis(scaleX, plot, style));

  // 密度图例
  parts.push(
    renderTextBlock({
      lines: [`每格最多 ${maxCount} 个观测`],
      x: plot.x + plot.width,
      y: plot.y - 10,
      fontSize: FONT.axisLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.mutedColor,
      anchor: 'end',
      opacity: 0.66,
    }),
  );

  return parts.join('');
}

export const hexBinDefinition: ChartDefinition<'HexBin'> = {
  type: 'HexBin',
  name: '六边形分箱图',
  use: '大规模散点的聚集位置与密度',
  fields: 'items 的 value 为横轴数值、secondary 为纵轴数值',
  dataShape: 'items',
  render,
};
