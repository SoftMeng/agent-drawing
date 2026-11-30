import type { ChartContext, ChartDefinition } from './definition.js';
import { fitCards } from './card-fit.js';
import { renderEdgeLayer } from './arch-edges.js';
import { renderCard } from '../primitives/card.js';
import { renderPanel } from '../primitives/band.js';
import { renderTextBlock } from '../text/render.js';
import { renderTitle } from '../primitives/title.js';
import { FONT, RADIUS, clamp } from '../design/tokens.js';
import { DIAGRAM, PANEL_ACCENTS, ICON_ACCENTS, CARD_PADDING, ICON_SIZE, ICON_GAP } from '../theme/diagram.js';
import { iconFragment } from '../theme/icon-fragment.js';
import { inferIcon } from '../theme/icon-rules.js';
import { layoutGrid } from '../layout/engines/index.js';
import { densityFactor } from '../layout/resolve.js';
import type { ArchItem } from '../types.js';

const CARD_MIN_H = 34;
/** 有副文的卡片要多放一行字的高度。 */
const CARD_MIN_H_DESC = 44;
/** 卡片最小宽度：只保证卡片还是一张卡片，文字放不放得下由字号阶负责。 */
const CARD_MIN_W = 64;

/** 标题层级：分区与通栏层同级，分组低一档。 */
type TitleKind = 'layer' | 'group';

function titleKind(groupId: string, zoneIds: Set<string>, bandIds: Set<string>): TitleKind {
  return zoneIds.has(groupId) || bandIds.has(groupId) ? 'layer' : 'group';
}

/** 标题字号：随标题带缩放，封顶按层级给 —— 层级差要看得见。 */
function titleSize(headerHeight: number | undefined, kind: TitleKind): number {
  const band = headerHeight ?? FONT.archGroupTitle * 1.6;
  return Math.round(clamp(band * 0.62, 10, kind === 'layer' ? FONT.archZone : FONT.archGroupTitle));
}

function cardSpec(item: ArchItem) {
  return {
    id: item.id,
    label: item.label,
    description: item.description,
    minWidth: CARD_MIN_W,
    minHeight: item.description ? CARD_MIN_H_DESC : CARD_MIN_H,
  };
}

/**
 * 架构图：分区（列）× 分组（块）× 条目（卡片），底部可加通栏层。
 * 视觉语言与流程图不同：中性底、深色字，彩色只留给图标与分区标题。
 */
function render(ctx: ChartContext): string {
  const { data, options, hints } = ctx;
  const { font, isHandDrawn, seed, theme, width, showTitle } = options;
  const arch = data.archData;
  if (!arch || arch.zones.length === 0) return '';

  const zoneIds = new Set(arch.zones.map((zone) => zone.id));
  const bandIds = new Set(arch.bands.map((band) => band.id));

  const layout = layoutGrid({
    zones: arch.zones.map((zone) => ({
      id: zone.id,
      label: zone.label,
      columns: zone.columns,
      groups: zone.groups.map((group) => ({
        id: group.id,
        // 分组标题与分区标题相同就不重复显示，按无标题清单处理
        label: group.label === zone.label ? '' : group.label,
        columns: group.columns,
        items: group.items.map(cardSpec),
      })),
    })),
    bands: arch.bands.map((band) => ({
      id: band.id,
      label: band.label,
      items: band.items.map(cardSpec),
    })),
    edges: arch.edges.map((edge, index) => ({ id: `e${index}`, from: edge.from, to: edge.to, label: edge.label })),
    area: ctx.area,
    spacing: densityFactor(hints),
  });

  const offsetX = ctx.area.x + (ctx.area.width - layout.width) / 2;
  const offsetY = ctx.area.y + (ctx.area.height - layout.height) / 2;

  const accentOf = (zoneId: string): string =>
    PANEL_ACCENTS[Math.max(0, arch.zones.findIndex((zone) => zone.id === zoneId)) % PANEL_ACCENTS.length]!;
  const bandAccent = PANEL_ACCENTS[arch.zones.length % PANEL_ACCENTS.length]!;

  const frames: string[] = [];
  const labels: string[] = [];

  for (const group of layout.groups) {
    const kind = titleKind(group.id, zoneIds, bandIds);
    const isLayer = kind === 'layer';
    const accent = bandIds.has(group.id)
      ? bandAccent
      : accentOf(zoneIds.has(group.id) ? group.id : (group.parentId ?? ''));

    frames.push(
      renderPanel({
        x: group.box.x,
        y: group.box.y,
        width: group.box.width,
        height: group.box.height,
        radius: isLayer ? RADIUS.panel : RADIUS.node,
        fill: zoneIds.has(group.id) ? DIAGRAM.panelFill : DIAGRAM.groupFill,
        stroke: zoneIds.has(group.id) ? DIAGRAM.panelStroke : DIAGRAM.groupStroke,
        strokeWidth: 1,
        handDrawn: isHandDrawn,
        seed: seed + group.id.length,
      }),
    );

    if (!group.label || !group.labelPoint) continue;
    const size = titleSize(group.headerHeight, kind);
    labels.push(
      renderTextBlock({
        lines: [group.label],
        x: group.labelPoint.x,
        y: group.labelPoint.y + size * 0.35,
        fontSize: size,
        fontFamily: font.latin,
        fontFamilyCjk: font.cjk,
        fill: isLayer ? accent : DIAGRAM.groupInk,
        anchor: isLayer ? 'middle' : 'start',
        weight: isLayer ? 700 : 600,
      }),
    );
  }

  // 边标签要避开卡片与各级标题带，否则密集分区里会糊成一团；标题不容侵占
  const cardBoxes = layout.nodes.map((node) => node.box);
  const titleBoxes: { x: number; y: number; width: number; height: number }[] = [];
  for (const group of layout.groups) {
    if (!group.label || !group.labelPoint) continue;
    // 占位取整条标题带：标签落在标题旁边会被读成标题的一部分
    titleBoxes.push({
      x: group.box.x,
      y: group.box.y,
      width: group.box.width,
      height: group.headerHeight ?? FONT.archGroupTitle * 1.6,
    });
  }

  const { connectors, chips: edgeChips, labels: edgeLabels } = renderEdgeLayer({
    edges: layout.edges,
    cards: cardBoxes,
    titles: titleBoxes,
    font,
    metrics: ctx.metrics,
    handDrawn: isHandDrawn,
    seed,
  });

  const cards: string[] = [];
  const itemById = new Map<string, ArchItem>();
  for (const zone of arch.zones) {
    for (const group of zone.groups) {
      for (const item of group.items) itemById.set(item.id, item);
    }
  }
  for (const band of arch.bands) {
    for (const item of band.items) itemById.set(item.id, item);
  }

  const entries = layout.nodes.flatMap((node) => {
    const item = itemById.get(node.id);
    if (!item) return [];
    return [
      {
        node,
        item,
        fragment: iconFragment(item.icon ?? inferIcon(item.label)),
      },
    ];
  });

  const fit = fitCards(
    entries.map((entry) => ({
      width: entry.node.box.width,
      height: entry.node.box.height,
      label: entry.item.label,
      description: entry.item.description,
      icon: Boolean(entry.fragment),
    })),
    {
      fontSize: FONT.archItem,
      minFontSize: FONT.archItemMin,
      padding: CARD_PADDING,
      iconWidth: ICON_SIZE + ICON_GAP,
    },
  );

  for (const [index, entry] of entries.entries()) {
    const { node, item } = entry;
    const iconColor = ICON_ACCENTS[index % ICON_ACCENTS.length]!;
    cards.push(
      renderCard({
        x: node.box.x,
        y: node.box.y,
        width: node.box.width,
        height: node.box.height,
        label: item.label,
        description: item.description,
        font,
        fontSize: fit.fontSize,
        fill: DIAGRAM.cardFill,
        stroke: DIAGRAM.cardStroke,
        ink: DIAGRAM.cardInk,
        descInk: DIAGRAM.cardDescInk,
        padding: CARD_PADDING,
        icon: entry.fragment ? { fragment: entry.fragment, color: iconColor, size: ICON_SIZE } : undefined,
        iconGap: ICON_GAP,
        handDrawn: isHandDrawn,
        seed: seed + index,
      }),
    );
  }

  const title = options.showTitle
    ? renderTitle({
        title: data.title,
        width,
        theme,
        font,
        handDrawn: isHandDrawn,
        color: DIAGRAM.zoneInk,
      })
    : '';

  return `${title}<g transform="translate(${offsetX}, ${offsetY})">${frames.join('')}${connectors.join('')}${cards.join('')}${edgeChips.join('')}${edgeLabels.join('')}${labels.join('')}</g>`;
}

export const architectureDefinition: ChartDefinition<'Architecture'> = {
  type: 'Architecture',
  name: '架构图',
  use: '分层分区的系统架构、模块划分、能力地图',
  fields: 'archData.zones 与 archData.bands',
  dataShape: 'arch',
  render,
};
