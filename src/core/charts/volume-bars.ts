import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderPolyline } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { niceScale, renderValueAxis, renderCategoryAxis } from './axis-kit.js';
import { financePlot } from './finance-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 量价图：下量柱 + 上价格折线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const volumes = items.map((item) => Math.max(0, item.value ?? 0));
  const prices = items.map((item) => item.secondary ?? item.value ?? 0);
  const priceScale = niceScale(Math.min(...prices), Math.max(...prices));
  const volumeScale = niceScale(0, Math.max(...volumes));
  const area = ctx.area;
  const volumeHeight = Math.min(120, area.height * 0.3);
  const pricePlot = {
    x: area.x + 56,
    y: area.y + 10,
    width: area.width - 70,
    height: area.height - volumeHeight - 60,
  };
  const volumePlot = {
    x: pricePlot.x,
    y: pricePlot.y + pricePlot.height + 16,
    width: pricePlot.width,
    height: volumeHeight - 20,
  };
  const step = pricePlot.width / (items.length - 1);
  const pricePoints = items.map((item, index) => ({
    x: pricePlot.x + step * index,
    y: pricePlot.y + pricePlot.height * (1 - ((prices[index]! - priceScale.min) / (priceScale.max - priceScale.min || 1))),
  }));
  const color = familyOf(ctx.color(0)).accent;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(priceScale, pricePlot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderPolyline(pricePoints, {
      color,
      strokeWidth: 2,
      handDrawn: options.isHandDrawn,
      seed: options.seed,
    }),
  ];

  items.forEach((item, index) => {
    const height = (volumes[index]! / (volumeScale.max || 1)) * volumePlot.height;
    parts.push(
      renderSurface({
        path: shapePath('rect', Math.max(3, step * 0.5), height, options.seed + index, options.isHandDrawn, 1),
        x: pricePlot.x + step * index - (step * 0.5) / 2,
        y: volumePlot.y + volumePlot.height - height,
        fill: color,
        opacity: 0.55,
      }),
    );
  });

  parts.push(
    renderCategoryAxis(
      items.map((_, index) => pricePlot.x + step * index),
      items.map((item) => item.label),
      volumePlot,
      { font: options.font, line: DIAGRAM.connector, ink: DIAGRAM.cardDescInk, labelSize: FONT.axisLabel },
    ),
    renderTextBlock({
      lines: [`成交量 ${volumeScale.max}`],
      x: area.x,
      y: volumePlot.y + 12,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'start',
    }),
  );

  return parts.join('');
}

export const volumeBarsDefinition: ChartDefinition<'VolumeBars'> = {
  type: 'VolumeBars',
  name: '量价图',
  use: '成交量与价格对照、量价背离、交易活跃度',
  fields: 'items 的 label 为日期、value 为成交量、secondary 为收盘价',
  dataShape: 'items',
  render,
};
