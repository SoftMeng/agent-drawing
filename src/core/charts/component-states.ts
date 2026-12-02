import type { ChartContext, ChartDefinition } from './definition.js';
import { renderSurface } from '../primitives/surface.js';
import { renderTextBlock } from '../text/render.js';
import { shapePath } from '../shape/paths.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, SPACE } from '../design/tokens.js';

/** 组件状态：一个组件在各状态下的样例行。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const rowH = Math.min(76, (ctx.area.height - SPACE.md) / items.length);
  const buttonW = 168;
  const buttonH = Math.min(44, rowH * 0.56);
  const parts: string[] = [ctx.title()];

  items.forEach((item, index) => {
    const y = ctx.area.y + rowH * (index + 0.5);
    const disabled = /disabled|禁用/i.test(item.label);
    const color = disabled ? DIAGRAM.connector : familyOf(ctx.color(0)).accent;
    const filled = !disabled && !/ghost|ghost|次要/i.test(item.label);

    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 150, FONT.archItem)],
        x: ctx.area.x,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'start',
        weight: 600,
      }),
      renderSurface({
        path: shapePath('rect', buttonW, buttonH, options.seed + index, options.isHandDrawn, buttonH / 2),
        x: ctx.area.x + 170,
        y: y - buttonH / 2,
        fill: filled ? color : DIAGRAM.cardFill,
        stroke: color,
        strokeWidth: 1.6,
      }),
      renderTextBlock({
        lines: [truncateText(item.description?.trim() || '按钮', buttonW - SPACE.md * 2, FONT.archItem)],
        x: ctx.area.x + 170 + buttonW / 2,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: filled ? ctx.ink(color) : color,
        anchor: 'middle',
        weight: 600,
      }),
      renderTextBlock({
        lines: [item.value !== undefined ? `${item.value}` : ''],
        x: ctx.area.x + ctx.area.width,
        y: y + FONT.archItem * 0.35,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );
  });

  return parts.join('');
}

export const componentStatesDefinition: ChartDefinition<'ComponentStates'> = {
  type: 'ComponentStates',
  name: '组件状态图',
  use: '交互规范、状态机文档、设计系统交付',
  fields: 'items 的 label 为状态名、description 为按钮文案、value 为备注序号',
  dataShape: 'items',
  render,
};
