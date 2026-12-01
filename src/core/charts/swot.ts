import type { ChartContext, ChartDefinition } from './definition.js';
import { layoutMatrix } from '../layout/engines/matrix.js';
import { densityFactor } from '../layout/resolve.js';
import { renderBoardCards } from './board-kit.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { familyOf } from '../theme/family.js';
import { DIAGRAM } from '../theme/diagram.js';
import { FONT, RADIUS } from '../design/tokens.js';

/** 象限顺序：左上优势、右上劣势、左下机会、右下威胁。 */
const QUADRANTS = ['优势', '劣势', '机会', '威胁'];
const ALIASES: Record<string, string> = {
  优势: '优势',
  strengths: '优势',
  劣势: '劣势',
  weaknesses: '劣势',
  机会: '机会',
  opportunities: '机会',
  威胁: '威胁',
  threats: '威胁',
};

/** SWOT 矩阵：四象限盘点。 */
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
        minWidth: 0,
        minHeight: 0,
      })),
    }));

  const layout = layoutMatrix({
    rows: [groupsOf(['优势', '劣势']), groupsOf(['机会', '威胁'])],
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
        handDrawn: options.isHandDrawn,
        seed: options.seed + group.id.length,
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

export const swotDefinition: ChartDefinition<'Swot'> = {
  type: 'Swot',
  name: 'SWOT 矩阵',
  use: '内部分析、外部环境、竞争格局盘点',
  fields: 'items[].group 取值为 优势 / 劣势 / 机会 / 威胁',
  dataShape: 'items',
  render,
};
