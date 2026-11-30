import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { FONT } from '../design/tokens.js';

/** 鱼骨图（石川图）：主脊通向结果，分类骨斜插在脊上。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const categories = [...new Set(items.map((item) => item.group?.trim() || '原因'))];

  // 主脊：横贯内容区，鱼头留在右侧
  const spineRight = ctx.area.x + ctx.area.width - 150;
  const spineY = ctx.area.y + ctx.area.height / 2;
  const spineLeft = ctx.area.x + 40;

  const parts: string[] = [ctx.title()];
  parts.push(
    renderLine({
      x1: spineLeft,
      y1: spineY,
      x2: spineRight,
      y2: spineY,
      color: theme.primaryColor,
      strokeWidth: 2,
    }),
  );

  // 鱼头：结果
  const head = items.find((item) => !item.group)?.label ?? '问题';
  parts.push(
    renderTextBlock({
      lines: [truncateText(head, 140, FONT.nodeLabel)],
      x: spineRight + 12,
      y: spineY + FONT.nodeLabel * 0.36,
      fontSize: FONT.nodeLabel,
      fontFamily: font.latin,
      fontFamilyCjk: font.cjk,
      fill: theme.primaryColor,
      anchor: 'start',
      weight: 700,
    }),
  );

  const slot = (spineRight - spineLeft) / Math.max(1, categories.length);
  categories.forEach((category, index) => {
    const boneX = spineLeft + slot * (index + 0.5);
    const members = items.filter((item) => (item.group?.trim() || '原因') === category);
    const up = index % 2 === 0;
    const boneLength = Math.min(ctx.area.height * 0.38, 150 + members.length * 16);
    const tipY = up ? spineY - boneLength : spineY + boneLength;

    // 骨头朝鱼头方向倾斜
    parts.push(
      renderLine({
        x1: boneX,
        y1: spineY,
        x2: boneX + boneLength * 0.5,
        y2: tipY,
        color: theme.primaryColor,
        strokeWidth: 1.6,
        opacity: 0.75,
      }),
    );

    // 分类名贴骨头末端
    parts.push(
      renderTextBlock({
        lines: [truncateText(category, 120, FONT.archItem)],
        x: boneX + boneLength * 0.5,
        y: tipY + (up ? -6 : FONT.archItem * 1.1),
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: theme.primaryColor,
        anchor: 'middle',
        weight: 700,
      }),
    );

    // 子原因沿骨头排开
    members.forEach((member, memberIndex) => {
      const t = (memberIndex + 1) / (members.length + 1);
      const x = boneX + boneLength * 0.5 * t;
      const y = spineY + (tipY - spineY) * t;
      parts.push(
        renderDot({
          cx: x,
          cy: y,
          r: 3.5,
          fill: ctx.color(index % 6),
        }),
      );
      // 子原因用短引线挂在骨头上
      parts.push(
        renderLine({
          x1: x,
          y1: y,
          x2: x + 28,
          y2: y,
          color: theme.mutedColor,
          strokeWidth: 1,
          opacity: 0.6,
        }),
      );
      parts.push(
        renderTextBlock({
          lines: [truncateText(member.label, 130, FONT.axisLabel)],
          x: x + 34,
          y: y + FONT.axisLabel * 0.34,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: 'start',
        }),
      );
    });
  });

  return parts.join('');
}

export const fishboneDefinition: ChartDefinition<'Fishbone'> = {
  type: 'Fishbone',
  name: '鱼骨图',
  use: '根因分析、问题归因、故障排查',
  fields: 'items[].group 为原因分类，无 group 的条目为结果',
  dataShape: 'items',
  render,
};
