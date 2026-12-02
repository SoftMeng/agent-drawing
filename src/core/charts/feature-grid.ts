import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';

import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { INK } from '../theme/ink.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT } from '../design/tokens.js';
import { spacingFor } from '../layout/spacing.js';

/** 特性网格：行是功能，列是能力，有交集打勾。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { theme, font } = options;
  const features = [...new Set(items.map((item) => item.group?.trim() || '功能'))];
  const capabilities = [...new Set(items.map((item) => item.label.trim()))];

  const layout = layoutMatrix({
    rows: features.map((feature) =>
      capabilities.map((capability) => ({
        id: `${feature}-${capability}`,
        label: '',
        items: items
          .filter(
            (item) =>
              (item.group?.trim() || '功能') === feature && item.label.trim() === capability,
          )
          .map((item) => ({ id: item.id, label: item.label })),
      })),
    ),
    area: ctx.area,
    spacing: spacingFor(hints),
    headerHeight: 40,
    labelColumn: 120,
  });

  const parts: string[] = [ctx.title()];

  // 列名写在表头行
  const firstRow = layout.groups.filter((group) => group.id.startsWith(`${features[0]}-`));
  firstRow.forEach((group, index) => {
    parts.push(
      renderTextBlock({
        lines: [capabilities[index] ?? ''],
        x: group.box.x + group.box.width / 2,
        y: ctx.area.y + 26,
        fontSize: FONT.archItem,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'middle',
        weight: 700,
      }),
    );
  });

  for (const group of layout.groups) {
    const [feature = '', capability = ''] = group.id.split('-');
    const hit = group.childIds.length > 0;
    const color = ctx.color(Math.abs(capability.length * 7 + feature.length) % 6);
    const family = familyOf(color);
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: 6,
        fill: hit ? family.fill : DIAGRAM.groupFill,
        stroke: hit ? family.stroke : DIAGRAM.groupStroke,
        strokeWidth: 1,
      }),
    );
    if (hit) {
      parts.push(
        renderTextBlock({
          lines: ['✓'],
          x: group.box.x + group.box.width / 2,
          y: group.box.y + group.box.height / 2 + FONT.nodeLabel * 0.36,
          fontSize: FONT.nodeLabel,
          fontFamily: font.latin,
          fontFamilyCjk: font.cjk,
          fill: INK,
          anchor: 'middle',
          weight: 700,
        }),
      );
    }
  }

  // 行首：功能名
  layout.groups
    .filter((group) => group.id.endsWith(`-${capabilities[0]}`))
    .forEach((group) => {
      const feature = group.id.slice(0, group.id.length - capabilities[0]!.length - 1);
      parts.push(
        renderTextBlock({
          lines: [feature],
          x: ctx.area.x + 108,
          y: group.box.y + group.box.height / 2 + FONT.archItem * 0.35,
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

export const featureGridDefinition: ChartDefinition<'FeatureGrid'> = {
  type: 'FeatureGrid',
  name: '特性网格',
  use: '功能覆盖、能力对照、需求矩阵',
  fields: 'items[].group 为功能行、label 为能力列',
  dataShape: 'items',
  render,
};
