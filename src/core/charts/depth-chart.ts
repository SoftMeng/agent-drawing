import type { ChartContext, ChartDefinition } from './definition.js';
import { renderStepLine } from './finance-kit.js';
import { renderTextBlock } from '../text/render.js';
import { niceScale, renderValueAxis } from './axis-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { familyOf } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 深度图：买盘 / 卖盘两条阶梯线（按价格档位累计量）。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length < 2) return '';

  const plot = { x: ctx.area.x + 56, y: ctx.area.y + 24, width: ctx.area.width - 80, height: ctx.area.height - 80 };
  const max = Math.max(...items.map((item) => Math.abs(item.value ?? 0)), 1);
  const scale = niceScale(0, max);
  const sides = [
    { key: '买盘', match: (group: string) => group.includes('买'), color: familyOf(ctx.color(2)).accent },
    { key: '卖盘', match: (group: string) => group.includes('卖'), color: familyOf(ctx.color(0)).accent },
  ];

  const parts: string[] = [
    ctx.title(),
    renderValueAxis(scale, plot, {
      font: options.font,
      line: DIAGRAM.connector,
      ink: DIAGRAM.cardDescInk,
      labelSize: FONT.axisLabel,
    }),
  ];

  sides.forEach((side) => {
    const members = items.filter((item) => side.match(item.group?.trim() ?? ''));
    if (members.length < 2) return;
    const points = members.map((item, index) => ({
      x: plot.x + (plot.width * index) / (members.length - 1),
      y: plot.y + plot.height * (1 - Math.abs(item.value ?? 0) / (scale.max || 1)),
    }));
    parts.push(
      renderStepLine(points, {
        color: side.color,
        strokeWidth: 2,
        handDrawn: options.isHandDrawn,
        seed: options.seed + side.key.length,
      }),
      renderTextBlock({
        lines: [side.key],
        x: plot.x + 6,
        y: plot.y - 8 + (side.key === '买盘' ? 0 : 16),
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: side.color,
        anchor: 'start',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const depthChartDefinition: ChartDefinition<'DepthChart'> = {
  type: 'DepthChart',
  name: '盘口深度图',
  use: '买卖盘挂单分布、流动性深度、价差结构',
  fields: 'items 的 group 标 买盘 / 卖盘，value 为该档挂单量，label 为价格档位',
  dataShape: 'items',
  render,
};
