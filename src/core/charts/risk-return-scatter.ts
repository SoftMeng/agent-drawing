import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { niceScale, renderValueAxis } from './axis-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 风险收益散点：横轴风险、纵轴收益，附中位分割线。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const risks = items.map((item) => Math.abs(item.secondary ?? 0));
  const returns = items.map((item) => item.value ?? 0);
  const xScale = niceScale(0, Math.max(...risks));
  const yScale = niceScale(Math.min(...returns), Math.max(...returns));
  const plot = { x: ctx.area.x + 60, y: ctx.area.y + 24, width: ctx.area.width - 90, height: ctx.area.height - 80 };
  const x = (risk: number) => plot.x + (risk / (xScale.max || 1)) * plot.width;
  const y = (value: number) => plot.y + plot.height * (1 - (value - yScale.min) / (yScale.max - yScale.min || 1));
  const midRisk = xScale.max / 2;
  const midReturn = (yScale.max + yScale.min) / 2;

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(yScale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
    renderLine({ x1: x(midRisk), y1: plot.y, x2: x(midRisk), y2: plot.y + plot.height, color: DIAGRAM.cardStroke, strokeWidth: 1 }),
    renderLine({ x1: plot.x, y1: y(midReturn), x2: plot.x + plot.width, y2: y(midReturn), color: DIAGRAM.cardStroke, strokeWidth: 1 }),
    renderTextBlock({
      lines: ['高收益 · 高风险'],
      x: plot.x + plot.width,
      y: plot.y + 14,
      fontSize: FONT.archItemMin,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  ];

  items.forEach((item, index) => {
    parts.push(
      renderDot({ cx: x(risks[index]!), cy: y(returns[index]!), r: 7, fill: familyOf(ctx.color(index % 6)).accent, opacity: 0.85 }),
      renderTextBlock({
        lines: [truncateText(item.label, 90, FONT.archItemMin)],
        x: x(risks[index]!) + 11,
        y: y(returns[index]!) + 4,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'start',
      }),
    );
  });

  parts.push(
    renderTextBlock({
      lines: ['风险 →'],
      x: plot.x + plot.width,
      y: plot.y + plot.height + 24,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  );

  return parts.join('');
}

export const riskReturnScatterDefinition: ChartDefinition<'RiskReturnScatter'> = {
  type: 'RiskReturnScatter',
  name: '风险收益散点',
  use: '资产配置对比、风险收益权衡、组合筛选',
  fields: 'items 的 value 为收益率、secondary 为风险（绝对值），label 为资产名',
  dataShape: 'items',
  render,
};
