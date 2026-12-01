import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { SURFACE_INK } from '../theme/family.js';
import { FONT } from '../design/tokens.js';

/** 维恩图：group 可写 "A" 或 "A,B"，多组即落在交叠区。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const setNames = [...new Set(items.flatMap((item) => (item.group ?? '').split(',').map((name) => name.trim()).filter(Boolean)))];
  if (setNames.length < 2) return '';

  const count = setNames.length;
  const radius = Math.min(ctx.area.width, ctx.area.height) / 2 - 40;
  const cx = ctx.area.x + ctx.area.width / 2;
  const cy = ctx.area.y + ctx.area.height / 2;
  const offset = radius * 0.52;

  // 圆心：两圆沿水平错开，三圆呈三角
  const centers = count === 2
    ? [
        { x: cx - offset * 0.6, y: cy },
        { x: cx + offset * 0.6, y: cy },
      ]
    : [
        { x: cx - offset * 0.55, y: cy - offset * 0.3 },
        { x: cx + offset * 0.55, y: cy - offset * 0.3 },
        { x: cx, y: cy + offset * 0.5 },
      ];

  const membersOf = (index: number) =>
    items.filter((item) => (item.group ?? '').split(',').map((name) => name.trim()).includes(setNames[index]!));

  const parts: string[] = [ctx.title()];

  centers.forEach((center, index) => {
    const color = ctx.color(index % 6);
    parts.push(
      renderDot({
        cx: center.x,
        cy: center.y,
        r: radius,
        fill: tint(color, 0.55),
        stroke: tint(color, 0.35),
        strokeWidth: 1.4,
        opacity: 0.7,
      }),
    );
  });

  // 交集中的元素画在圆心
  const shared = items.filter(
    (item) => (item.group ?? '').split(',').filter(Boolean).length > 1,
  );
  shared.slice(0, 3).forEach((item, itemIndex) => {
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 120, FONT.axisLabel)],
        x: cx,
        y: cy - 6 + itemIndex * FONT.axisLabel * 1.4,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  // 集合名标在各自圆的外侧
  centers.forEach((center, index) => {
    const color = ctx.color(index % 6);
    const members = membersOf(index);
    const label = setNames[index]!;
    const only = members.filter(
      (item) =>
        (item.group ?? '').split(',').filter(Boolean).length === 1,
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(label, 120, FONT.archGroup)],
        x: center.x,
        y: center.y - radius + FONT.archGroup * 1.2,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: SURFACE_INK,
        anchor: 'middle',
        weight: 700,
      }),
    );
    // 独有元素贴圆的外侧，避免压在交集上
    const outward = centers.length === 2
      ? (index === 0 ? -1 : 1)
      : index === 2
        ? 0
        : index === 0
          ? -1
          : 1;
    only.slice(0, 3).forEach((item, itemIndex) => {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.label, 120, FONT.axisLabel)],
          x: center.x + outward * radius * 0.55,
          y: center.y - radius * 0.25 + itemIndex * FONT.axisLabel * 1.4,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'middle',
        }),
      );
    });
  });

  return parts.join('');
}

export const vennDefinition: ChartDefinition<'Venn'> = {
  type: 'Venn',
  name: '维恩图',
  use: '集合关系、交叠人群、方案覆盖',
  fields: 'items[].group 为集合名，多个集合用逗号分隔',
  dataShape: 'items',
  render,
};
