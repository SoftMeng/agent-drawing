import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutGantt } from '../layout/engines/gantt.js';
import { densityFactor } from '../layout/resolve.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { readableText, tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';
import { SURFACE_INK } from '../theme/family.js';

/** 甘特图：泳道按时间轴排布任务条。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;
  const lanes = [...new Set(items.map((item) => item.group?.trim() || '任务'))].map((label) => ({
    id: label,
    label,
    items: items.filter((item) => (item.group?.trim() || '任务') === label),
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
    spacing: densityFactor(hints),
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
    const item = byId.get(node.id);
    if (!item) continue;
    const color = colorOf.get(node.groupId ?? '') ?? ctx.color(0);
    parts.push(
      renderPanel({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        radius: 5,
        fill: color,
        stroke: 'none',
        opacity: 0.9,
      }),
    );
    const inside = ctx.metrics.width(item.label, FONT.archItem) < node.box.width - 16;
    parts.push(
      renderTextBlock({
        lines: [truncateText(item.label, inside ? node.box.width - 16 : 160, FONT.archItem)],
        x: inside ? node.box.x + 8 : node.box.x + node.box.width + 8,
        y: node.box.y + node.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: inside ? readableText(color, SURFACE_INK) : DIAGRAM.cardInk,
        anchor: 'start',
        weight: 600,
      }),
    );
  }

  // 时间轴：刻度落在绘图区底部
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

export const ganttDefinition: ChartDefinition<'Gantt'> = {
  type: 'Gantt',
  name: '甘特图',
  use: '项目排期、任务进度、里程碑计划',
  fields: 'items 的 group 为泳道、value 为开始周次、duration 为持续周数',
  dataShape: 'items',
  render,
};
