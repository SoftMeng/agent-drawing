import type { ChartContext, ChartDefinition } from './definition.js';
import type { DiagramItem } from '../types.js';
import { renderLine } from '../primitives/connector.js';
import { renderDot } from '../primitives/mark.js';
import { renderTextBlock } from '../text/render.js';
import { renderPanel } from '../primitives/band.js';
import { truncateText } from '../text/layout.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 面板内边距与条目行距 */
const PAD_X = 16;
const ITEM_H = 26;
const BLOCK_GAP = 26;
const RAIL_W = 80;

interface VersionGroup {
  version: string;
  color: string;
  entries: DiagramItem[];
}

/** 变更日志时间线：版本轨 + 发布说明面板。 */
function render(ctx: ChartContext): string {
  const { data, options } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const versions = [...new Set(items.map((item) => item.group?.trim() || '未发布'))];
  const groups: VersionGroup[] = versions.map((version, index) => ({
    version,
    color: familyOf(ctx.color(index % 6)).accent,
    entries: items.filter((item) => (item.group?.trim() || '未发布') === version),
  }));

  const railX = ctx.area.x + RAIL_W;
  const panelX = railX + 26;
  const panelWidth = ctx.area.width - (panelX - ctx.area.x);
  const panelHeight = (group: VersionGroup) => 18 + group.entries.length * ITEM_H + 12;
  const totalHeight = groups.reduce((sum, group) => sum + panelHeight(group), 0) + BLOCK_GAP * (groups.length - 1);

  let y = ctx.area.y + (ctx.area.height - totalHeight) / 2;
  const parts: string[] = [];

  // 时间轴竖线：贯穿各版本节点
  if (groups.length > 1) {
    parts.push(
      renderLine({
        x1: railX,
        y1: y + 20,
        x2: railX,
        y2: y + totalHeight - panelHeight(groups[groups.length - 1]!) + 20,
        color: DIAGRAM.connector,
        strokeWidth: 1.5,
      }),
    );
  }

  for (const group of groups) {
    const height = panelHeight(group);
    parts.push(
      renderPanel({
        x: panelX,
        y,
        width: panelWidth,
        height,
        radius: RADIUS.panel,
        fill: DIAGRAM.groupFill,
        stroke: DIAGRAM.cardStroke,
        strokeWidth: 1,
      }),
      renderDot({ cx: railX, cy: y + 20, r: 6, fill: group.color, stroke: DIAGRAM.cardFill, strokeWidth: 2 }),
      renderTextBlock({
        lines: [group.version],
        x: railX - 16,
        y: y + 25,
        fontSize: FONT.archItem,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: group.color,
        anchor: 'end',
        weight: 700,
      }),
    );

    group.entries.forEach((entry, index) => {
      const rowY = y + 20 + index * ITEM_H;
      parts.push(
        renderDot({ cx: panelX + PAD_X + 3, cy: rowY - 4, r: 2.5, fill: group.color, opacity: 0.75 }),
        renderTextBlock({
          lines: [truncateText(entry.label, 400, FONT.archItem)],
          x: panelX + PAD_X + 16,
          y: rowY,
          fontSize: FONT.archItem,
          fontFamily: options.font.latin,
          fontFamilyCjk: options.font.cjk,
          fill: DIAGRAM.cardInk,
          anchor: 'start',
        }),
      );
    });

    parts.push(
      renderTextBlock({
        lines: [`${group.entries.length} 项`],
        x: panelX + panelWidth - PAD_X,
        y: y + 20,
        fontSize: FONT.archItemMin,
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
        fill: DIAGRAM.cardDescInk,
        anchor: 'end',
      }),
    );

    y += height + BLOCK_GAP;
  }

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const changelogTimelineDefinition: ChartDefinition<'ChangelogTimeline'> = {
  type: 'ChangelogTimeline',
  name: '变更日志时间线',
  use: '版本发布记录、迭代内容、发布说明',
  fields: 'items 的 group 为版本、label 为变更条目',
  dataShape: 'items',
  render,
};
