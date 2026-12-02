import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutGantt } from '../layout/engines/gantt.js';

import { renderPanel } from '../primitives/band.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 路线图：阶段横条铺底，里程碑落在时间轴上。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const lanes = [...new Set(items.map((item) => item.group?.trim() || '阶段'))].map((label) => ({
    id: label,
    label,
    items: items.filter((item) => (item.group?.trim() || '阶段') === label),
  }));

  const layout = layoutGantt({
    lanes: lanes.map((lane) => ({
      id: lane.id,
      label: lane.label,
      tasks: lane.items.map((item) => ({
        id: item.id,
        label: item.label,
        start: item.value!,
        duration: typeof item.duration === 'number' ? Math.max(0.1, item.duration) : 1,
      })),
    })),
    area: ctx.area,
    spacing: spacingFor(hints),
    phaseBars: true,
  });

  const colorOf = new Map(lanes.map((lane, index) => [lane.id, ctx.color(index)]));
  const parts: string[] = [ctx.title()];

  for (const group of layout.groups) {
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: RADIUS.panel,
        fill: tint(colorOf.get(group.id) ?? ctx.color(0), 0.96),
        stroke: tint(colorOf.get(group.id) ?? ctx.color(0), 0.78),
        strokeWidth: 1,
      }),
    );
    if (!group.labelPoint) continue;
    parts.push(
      renderTextBlock({
        lines: [group.label ?? ''],
        x: group.labelPoint.x,
        y: group.labelPoint.y + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  for (const node of layout.nodes) {
    const color = colorOf.get(node.groupId ?? '') ?? ctx.color(0);
    if (node.id.startsWith('phase:')) {
      parts.push(
        renderPanel({
          x: node.box.x,
          y: node.box.y + node.box.height * 0.34,
          width: node.box.width,
          height: node.box.height * 0.32,
          radius: 4,
          fill: tint(color, 0.35),
          stroke: 'none',
        }),
      );
      continue;
    }
    const item = byId.get(node.id);
    if (!item) continue;
    parts.push(
      renderDot({
        cx: node.box.x + node.box.width / 2,
        cy: node.box.y + node.box.height / 2,
        r: 6,
        fill: color,
        stroke: theme.backgroundColor,
        strokeWidth: 1.5,
      }),
    );
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, 130, FONT.archItem)],
        x: node.box.x + node.box.width / 2,
        y: node.box.y - 10,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
        halo: DIAGRAM.markHalo,
      }),
    );
  }

  if (layout.axis) {
    layout.axis.ticks.forEach((tick) => {
      parts.push(
        renderTextBlock({
          lines: [`第 ${tick.value} 周`],
          x: tick.x,
          y: layout.axis!.plot.y + layout.axis!.plot.height + 22,
          fontSize: FONT.axisLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: theme.mutedColor,
          anchor: 'middle',
          opacity: 0.75,
        }),
      );
    });
  }

  return parts.join('');
}

export const roadmapDefinition: ChartDefinition<'Roadmap'> = {
  type: 'Roadmap',
  name: '路线图',
  use: '版本规划、阶段目标、交付节奏',
  fields: 'items 的 group 为阶段、value 为周次、duration 为跨度',
  dataShape: 'items',
  render,
};
