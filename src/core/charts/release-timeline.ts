import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderLine } from '../primitives/connector.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/**
 * 发布节奏：时间轴上按发布先后排版本，上下交替出牌避免文字打架。
 * 相邻发布的间隔就是节奏，间隔忽大忽小说明节奏不稳。
 */
function render(ctx: ChartContext): string {
  const items = ctx.data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = ctx.options;
  const ordered = [...items].sort((a, b) => a.value! - b.value!);
  const minX = ctx.area.x + 40;
  const maxX = ctx.area.x + ctx.area.width - 40;
  const span = ordered[ordered.length - 1]!.value! - ordered[0]!.value! || 1;
  const xOf = (value: number) => minX + ((maxX - minX) * (value - ordered[0]!.value!)) / span;
  const axisY = ctx.area.y + ctx.area.height / 2;
  const stem = Math.min(110, ctx.area.height / 4);

  const parts: string[] = [
    ctx.title(),
    renderLine({
      x1: minX - 24,
      y1: axisY,
      x2: maxX + 24,
      y2: axisY,
      color: DIAGRAM.connector,
      strokeWidth: 1.6,
      opacity: 0.7,
    }),
  ];

  ordered.forEach((item, index) => {
    const x = xOf(item.value!);
    const up = index % 2 === 0;
    const endY = axisY + (up ? -stem : stem);
    const color = ctx.color(index % 6);

    parts.push(
      renderLine({
        x1: x,
        y1: axisY,
        x2: x,
        y2: endY,
        color: DIAGRAM.connector,
        strokeWidth: 1.3,
        opacity: 0.6,
      }),
      renderDot({
        cx: x,
        cy: axisY,
        r: 6,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.8,
      }),
      renderTextBlock({
        lines: [item.label.trim()],
        x,
        y: endY + (up ? -10 : 22),
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
    if (item.description?.trim()) {
      parts.push(
        renderTextBlock({
          lines: [truncateText(item.description, 150, FONT.axisLabel)],
          x,
          y: endY + (up ? 8 : 40),
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: 'middle',
          opacity: 0.78,
        }),
      );
    }
  });

  return parts.join('');
}

export const releaseTimelineDefinition: ChartDefinition<'ReleaseTimeline'> = {
  type: 'ReleaseTimeline',
  name: '发布节奏',
  use: '版本发布节奏、迭代间隔、上线历史',
  fields: 'items 的 label 为版本号、description 为发布内容、value 为发布时间（先后顺序）',
  dataShape: 'items',
  render,
};
