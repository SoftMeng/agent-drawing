import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';
import { densityFactor } from '../layout/resolve.js';
import { renderBoardCards } from './board-kit.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 四象限：政策、经济、社会、技术。 */
const QUADRANTS = ['政策', '经济', '社会', '技术'];
const ALIASES: Record<string, string> = {
  政策: '政策',
  political: '政策',
  经济: '经济',
  economic: '经济',
  社会: '社会',
  social: '社会',
  技术: '技术',
  technological: '技术',
  technology: '技术',
};

/** PEST 分析：宏观环境四象限。 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const items = data.items.filter((item) => item.label.trim());
  if (items.length === 0) return '';

  const buckets = new Map<string, typeof items>();
  for (const item of items) {
    const raw = item.group?.trim() ?? '';
    const key = ALIASES[raw] ?? (QUADRANTS.includes(raw) ? raw : '');
    if (!key) continue;
    buckets.set(key, [...(buckets.get(key) ?? []), item]);
  }
  if (buckets.size === 0) return '';

  const groupsOf = (names: string[]) =>
    names.map((name) => ({
      id: name,
      label: name,
      items: (buckets.get(name) ?? []).map((item) => ({
        id: item.id,
        label: item.label,
        description: item.description,
      })),
    }));

  const layout = layoutMatrix({
    rows: [groupsOf(['政策', '经济']), groupsOf(['社会', '技术'])],
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const colorOf = new Map(QUADRANTS.map((name, index) => [name, ctx.color(index)]));
  const parts: string[] = [];

  for (const group of layout.groups) {
    if (!QUADRANTS.includes(group.id)) continue;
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
        fontFamily: options.font.latin,
        fontFamilyCjk: options.font.cjk,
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

export const pestDefinition: ChartDefinition<'Pest'> = {
  type: 'Pest',
  name: 'PEST 分析',
  use: '宏观环境扫描、战略输入、外部约束',
  fields: 'items[].group 取值为 政策 / 经济 / 社会 / 技术',
  dataShape: 'items',
  render,
};
