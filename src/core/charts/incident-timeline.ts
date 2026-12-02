import type { ChartContext, ChartDefinition } from './definition.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 事故时间线：阶段为行，事件按时间落点。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const phases = [...new Set(items.map((item) => item.group?.trim() || '处置'))];
  const plot = { x: ctx.area.x + 90, y: ctx.area.y + 30, width: ctx.area.width - 120, height: ctx.area.height - 80 };
  const laneHeight = plot.height / phases.length;
  const times = items.map((item) => item.value ?? 0);
  const maxTime = Math.max(...times, 1);
  const parts: string[] = [];

  phases.forEach((phase, phaseIndex) => {
    const y = plot.y + laneHeight * (phaseIndex + 0.5);
    parts.push(
      renderLine({
        x1: plot.x,
        y1: y,
        x2: plot.x + plot.width,
        y2: y,
        color: DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderTextBlock({
        lines: [phase],
        x: ctx.area.x,
        y: y + 4,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: familyOf(ctx.color(phaseIndex % 6)).accent,
        anchor: 'start',
        weight: 700,
      }),
    );
    items
      .filter((item) => (item.group?.trim() || '处置') === phase)
      .sort((a, b) => (a.value ?? 0) - (b.value ?? 0))
      .forEach((item, eventIndex) => {
        const x = plot.x + ((item.value ?? 0) / maxTime) * plot.width;
        // 同一阶段内事件可能挨得很近：标签上下交错，避免互压
        const labelY = y + (eventIndex % 2 === 0 ? -14 : 26);
        parts.push(
          renderDot({ cx: x, cy: y, r: 6, fill: familyOf(ctx.color(phaseIndex % 6)).accent, stroke: DIAGRAM.cardFill, strokeWidth: 1.5 }),
          renderTextBlock({
            lines: [truncateText(item.label, 110, FONT.archItemMin)],
            x,
            y: labelY,
            fontSize: FONT.archItemMin,
            fontFamily: options.font.latin,
            fontFamilyCjk: options.font.cjk,
            fill: DIAGRAM.cardInk,
            anchor: 'middle',
            weight: 600,
          }),
        );
      });
  });

  parts.push(
    renderTextBlock({
      lines: [`0 ~ ${maxTime} 分钟`],
      x: plot.x + plot.width,
      y: plot.y - 12,
      fontSize: FONT.axisLabel,
      fontFamily: options.font.latin,
      fontFamilyCjk: options.font.cjk,
      fill: DIAGRAM.cardDescInk,
      anchor: 'end',
    }),
  );

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const incidentTimelineDefinition: ChartDefinition<'IncidentTimeline'> = {
  type: 'IncidentTimeline',
  name: '事故处置时间线',
  use: '故障处置过程、事件复盘、响应时效',
  fields: 'items 的 group 为处置阶段、label 为事件、value 为相对分钟数',
  dataShape: 'items',
  render,
};
