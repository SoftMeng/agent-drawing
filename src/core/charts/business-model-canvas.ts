import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';
import { densityFactor } from '../layout/resolve.js';
import { renderBoardCards } from './board-kit.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 商业模式画布：九宫格固定版位。 */
const BLOCKS = [
  '关键合作方',
  '关键业务',
  '核心资源',
  '价值主张',
  '客户细分',
  '渠道通路',
  '客户关系',
  '收入来源',
  '成本结构',
];

const CANVAS_ROWS = [
  ['关键合作方', '关键业务', '核心资源'],
  ['价值主张', '客户细分', '渠道通路'],
  ['客户关系', '收入来源', '成本结构'],
];

/** 商务画布：九个版位填内容。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const { font } = options;
  const buckets = new Map<string, typeof items>();
  for (const item of items) {
    const key = item.group?.trim() ?? '';
    const block = BLOCKS.find((name) => name === key || name.includes(key) || key.includes(name));
    if (!block) continue;
    buckets.set(block, [...(buckets.get(block) ?? []), item]);
  }
  if (buckets.size === 0) return '';

  const layout = layoutMatrix({
    rows: CANVAS_ROWS.map((row) =>
      row.map((name) => ({
        id: name,
        label: name,
        items: (buckets.get(name) ?? []).map((item) => ({
          id: item.id,
          label: item.label,
          description: item.description,
        })),
      })),
    ),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const colorOf = new Map(BLOCKS.map((name, index) => [name, ctx.color(index % 6)]));
  const parts: string[] = [];

  for (const group of layout.groups) {
    const color = colorOf.get(group.id) ?? ctx.color(0);
    const family = familyOf(color);
    parts.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: RADIUS.panel,
        fill: family.fill,
        stroke: family.stroke,
        strokeWidth: 1,
      }),
    );
    if (!group.labelPoint) continue;
    parts.push(
      renderTextBlock({
        lines: [group.label ?? ''],
        x: group.labelPoint.x,
        y: group.labelPoint.y + FONT.archGroup * 0.35,
        fontSize: FONT.archGroup,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: DIAGRAM.zoneInk,
        anchor: 'start',
        weight: 700,
      }),
    );
  }

  const byId = new Map(items.map((item) => [item.id, item]));
  const cards = layout.nodes.flatMap((node) => {
    const item = byId.get(node.id);
    if (!item) return [];
    const group = layout.groups.find((entry) => entry.childIds.includes(node.id));
    return [
      {
        id: node.id,
        label: item.label,
        description: item.description,
        box: node.box,
        color: colorOf.get(group?.id ?? '') ?? ctx.color(0),
      },
    ];
  });

  parts.push(
    renderBoardCards(cards, {
      font: options.font,
      fontSize: FONT.archItem,
      theme: options.theme,
      handDrawn: options.isHandDrawn,
      seed: options.seed + 11,
    }),
  );

  return `${ctx.title()}<g>${parts.join('')}</g>`;
}

export const businessModelCanvasDefinition: ChartDefinition<'BusinessModelCanvas'> = {
  type: 'BusinessModelCanvas',
  name: '商业模式画布',
  use: '商业模式梳理、价值主张与结构',
  fields: 'items[].group 取值为九个版位名称',
  dataShape: 'items',
  render,
};
