import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';

import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { truncateText } from '../text/layout.js';
import { tint } from '../util/color.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 系数显示精度。 */
const DIGITS = 2;

/**
 * 相关矩阵：行列都是变量，格内是相关系数。
 * 正相关取主题色、负相关取警示色，饱和度随绝对值上升。
 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => typeof item.value === 'number');
  if (items.length === 0) return '';

  const { theme, font } = options;

  const variables: string[] = [];
  for (const item of items) {
    const row = item.label.trim();
    const column = item.group?.trim() || row;
    if (!variables.includes(row)) variables.push(row);
    if (!variables.includes(column)) variables.push(column);
  }
  if (variables.length === 0) return '';

  // 只给了上三角也能画出对称矩阵
  const lookup = new Map<string, number>();
  for (const item of items) {
    const row = item.label.trim();
    const column = item.group?.trim() || row;
    lookup.set(`${row}|${column}`, item.value!);
  }
  const coefficient = (row: string, column: string): number | undefined =>
    lookup.get(`${row}|${column}`) ?? lookup.get(`${column}|${row}`);

  const layout = layoutMatrix({
    rows: variables.map((row) =>
      variables.map((column) => ({
        id: `${row}|${column}`,
        label: '',
        items: [{ id: `${row}|${column}`, label: '' }],
      })),
    ),
    area: ctx.area,
    spacing: spacingFor(hints),
    headerHeight: 48,
    labelColumn: 104,
  });

  const parts: string[] = [ctx.title()];

  for (const group of layout.groups) {
    const [row = '', column = ''] = group.id.split('|');
    const value = coefficient(row, column);
    const strength = value === undefined ? 0 : Math.min(1, Math.abs(value));
    const base = value !== undefined && value < 0 ? theme.dangerColor : theme.primaryColor;

    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: 4,
        fill: value === undefined ? DIAGRAM.groupFill : tint(base, 0.93 - strength * 0.78),
        stroke: DIAGRAM.groupStroke,
        strokeWidth: 1,
      }),
    );

    parts.push(
      renderTextBlock({
        lines: [value === undefined ? '—' : value.toFixed(DIGITS)],
        x: group.box.x + group.box.width / 2,
        y: group.box.y + group.box.height / 2 + FONT.axisLabel * 0.34,
        fontSize: FONT.axisLabel,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: value === undefined ? DIAGRAM.groupInk : strength > 0.62 ? DIAGRAM.markInk : DIAGRAM.cardInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  }

  // 列名在上，行名在左
  variables.forEach((variable) => {
    const cell = layout.groups.find((group) => group.id.endsWith(`|${variable}`));
    if (!cell) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(variable, 88, FONT.archItem)],
        x: cell.box.x + cell.box.width / 2,
        y: ctx.area.y + 32,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'middle',
        weight: 600,
      }),
    );
  });

  variables.forEach((variable) => {
    const cell = layout.groups.find((group) => group.id.startsWith(`${variable}|`));
    if (!cell) return;
    parts.push(
      renderTextBlock({
        lines: [truncateText(variable, 88, FONT.archItem)],
        x: ctx.area.x + 92,
        y: cell.box.y + cell.box.height / 2 + FONT.archItem * 0.34,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.groupInk,
        anchor: 'end',
        weight: 600,
      }),
    );
  });

  return parts.join('');
}

export const correlationMatrixDefinition: ChartDefinition<'CorrelationMatrix'> = {
  type: 'CorrelationMatrix',
  name: '相关矩阵',
  use: '变量相关性、特征冗余、指标联动',
  fields: 'items 的 label 为行变量、group 为列变量、value 为相关系数（-1 到 1）',
  dataShape: 'items',
  render,
};
