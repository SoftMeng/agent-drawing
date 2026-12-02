import type { ChartContext, ChartDefinition } from './definition.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { renderLine } from '../primitives/connector.js';
import { sequentialFill } from './matrix-kit.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';

/** 严重度档位：自上而下由重到轻。 */
const SEVERITY_LABELS: Record<number, string> = {
  5: '致命',
  4: '严重',
  3: '一般',
  2: '轻微',
  1: '提示',
};
/** 严重度轴的行距占比。 */
const SEVERITY_STEPS = [5, 4, 3, 2, 1];

/** 技术债地图：纵轴严重度，分带模块，气泡大小为工时。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const modules = [...new Set(items.map((item) => item.group?.trim() || '模块'))];
  const axisWidth = 52;
  const plot = {
    x: ctx.area.x + axisWidth,
    y: ctx.area.y + 34,
    width: ctx.area.width - axisWidth,
    height: ctx.area.height - 74,
  };
  const bandWidth = plot.width / modules.length;
  const rowHeight = plot.height / SEVERITY_STEPS.length;
  const maxHours = Math.max(...items.map((item) => Math.abs(item.value ?? 0)), 1);
  const parts: string[] = [ctx.title()];

  // 严重度轴：网格线 + 档位名
  SEVERITY_STEPS.forEach((severity, index) => {
    const y = plot.y + rowHeight * (index + 0.5);
    parts.push(
      renderLine({
        x1: plot.x,
        y1: y,
        x2: plot.x + plot.width,
        y2: y,
        color: DIAGRAM.connector,
        strokeWidth: 1,
        opacity: 0.45,
      }),
      renderTextBlock({
        lines: [SEVERITY_LABELS[severity] ?? String(severity)],
        x: plot.x - 12,
        y: y + FONT.axisLabel * 0.35,
        fontSize: FONT.axisLabel,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
      }),
    );
  });

  // 模块分带：带子标题当分区标题
  modules.forEach((module, moduleIndex) => {
    parts.push(
      renderTextBlock({
        lines: [module],
        x: plot.x + bandWidth * (moduleIndex + 0.5),
        y: plot.y - 14,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  const sameSlot = new Map<string, number>();
  items.forEach((item) => {
    const module = item.group?.trim() || '模块';
    const moduleIndex = modules.indexOf(module);
    const severity = Math.max(1, Math.min(5, Math.round(item.secondary ?? 1)));
    const hours = Math.abs(item.value ?? 0);
    const radius = 11 + 24 * Math.sqrt(hours / maxHours);
    const rowIndex = SEVERITY_STEPS.indexOf(severity);
    const slotKey = `${moduleIndex}|${severity}`;
    const offset = sameSlot.get(slotKey) ?? 0;
    sameSlot.set(slotKey, offset + 1);
    // 同格多笔债务左右错开，避免气泡重叠
    const spread = (offset % 2 === 0 ? -1 : 1) * Math.ceil((offset + 1) / 2) * bandWidth * 0.18;

    const cx = plot.x + bandWidth * (moduleIndex + 0.5) + spread;
    const cy = plot.y + rowHeight * (rowIndex + 0.5);
    const fill = sequentialFill(ctx.color(2), severity, 5);

    parts.push(
      renderDot({ cx, cy, r: radius, fill, opacity: 0.78 }),
      renderDot({ cx, cy, r: radius, fill: 'none', stroke: fill, strokeWidth: 1.6 }),
      renderTextBlock({
        lines: [truncateText(item.label, 110, FONT.archItemMin)],
        x: cx,
        y: cy + radius + 14,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 500,
      }),
      renderTextBlock({
        lines: [`${Math.round(hours)} 工时`],
        x: cx,
        y: cy + radius + 28,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'middle',
      }),
    );
  });

  return parts.join('');
}

export const techDebtMapDefinition: ChartDefinition<'TechDebtMap'> = {
  type: 'TechDebtMap',
  name: '技术债地图',
  use: '债务分布、治理优先级、重构排期',
  fields: 'items 的 group 为模块、label 为债务项、value 为工时、secondary 为严重度（1~5，5 最重）',
  dataShape: 'items',
  render,
};
