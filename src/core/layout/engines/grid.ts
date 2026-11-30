import type { EngineEdge, EngineGroup, EngineLayout, EngineNode, Point, Rect } from './types.js';
import { pointAtPath } from '../../util/geometry.js';
import { routeBetween } from './grid-route.js';
import type { GridRequest } from './grid-types.js';
import { planLayout, ratios } from './grid-plan.js';

/** 矩阵布局：分区（列）× 分组（块）× 条目（卡片），底部可加通栏层。 */
export function layoutGrid(request: GridRequest): EngineLayout {
  const r = ratios(request.spacing);
  const { plans, card } = planLayout(request, r);

  const nodes: EngineNode[] = [];
  const groups: EngineGroup[] = [];

  const widthRatio =
    plans.reduce((sum, zone) => sum + zone.widthRatio, 0) + Math.max(0, plans.length - 1) * r.zoneGap;
  const width = widthRatio * card.width;

  let cursorY = 0;
  let zoneX = 0;
  const zoneCenters: number[] = [];
  const headerBands: Rect[] = [];

  for (const zone of plans) {
    const zoneWidth = zone.widthRatio * card.width;
    const zoneHeight = zone.heightRatio * card.height;
    zoneCenters.push(zoneX + zoneWidth / 2);
    // 分组按列对齐：同列的分组共享一条左边界与同一宽度，行与行才整齐
    const gapX = r.groupGap * card.width;
    const columnWidths: number[] = [];
    for (let column = 0; column < zone.columns; column += 1) {
      const inColumn = zone.groups.filter((_, index) => index % zone.columns === column);
      columnWidths.push(Math.max(0, ...inColumn.map((group) => group.widthRatio * card.width)));
    }
    const columnsWidth =
      columnWidths.reduce((sum, width) => sum + width, 0) + Math.max(0, zone.columns - 1) * gapX;
    const columnOrigins: number[] = [];
    let cursor = zoneX + (zoneWidth - columnsWidth) / 2;
    for (const width of columnWidths) {
      columnOrigins.push(cursor);
      cursor += width + gapX;
    }
    const columnTops = new Array(zone.columns).fill((r.zoneHeader + r.zonePadY) * card.height);
    headerBands.push({ x: zoneX, y: 0, width: zoneWidth, height: r.zoneHeader * card.height });

    zone.groups.forEach((group, groupIndex) => {
      const groupWidth = columnWidths[groupIndex % zone.columns]!;
      const groupHeight = group.heightRatio * card.height;
      const groupX = columnOrigins[groupIndex % zone.columns]!;
      const groupTop = columnTops[groupIndex % zone.columns]!;
      const originY =
        groupTop + r.groupPadY * card.height + (group.spec.label ? r.groupHeader * card.height : 0);
      if (group.spec.label) {
        headerBands.push({
          x: groupX,
          y: groupTop,
          width: groupWidth,
          height: r.groupHeader * card.height,
        });
      }

      // 条目块在面板里居中，不满的尾行在块内居中
      const gap = r.itemGapX * card.width;
      const step = card.width + gap;
      const itemsWidth = group.columns * card.width + Math.max(0, group.columns - 1) * gap;
      const blockX = groupX + (groupWidth - itemsWidth) / 2;

      group.spec.items.forEach((item, index) => {
        const column = index % group.columns;
        const row = Math.floor(index / group.columns);
        const inRow = Math.min(group.columns, group.spec.items.length - row * group.columns);
        const rowOffset = (itemsWidth - (inRow * card.width + Math.max(0, inRow - 1) * gap)) / 2;
        nodes.push({
          id: item.id,
          box: {
            x: blockX + rowOffset + column * step,
            y: originY + row * (card.height + r.itemGapY * card.height),
            width: card.width,
            height: card.height,
          },
        });
      });

      groups.push({
        id: group.spec.id,
        label: group.spec.label,
        box: { x: groupX, y: groupTop, width: groupWidth, height: groupHeight },
        headerHeight: group.spec.label ? r.groupHeader * card.height : 0,
        labelPoint: group.spec.label
          ? {
              x: groupX + r.groupPadX * card.width,
              y: groupTop + (r.groupHeader * card.height) / 2,
            }
          : undefined,
        parentId: zone.spec.id,
        childIds: group.spec.items.map((item) => item.id),
      });

      columnTops[groupIndex % zone.columns] = groupTop + groupHeight + r.groupGap * card.height;
    });

    groups.push({
      id: zone.spec.id,
      label: zone.spec.label,
      box: { x: zoneX, y: 0, width: zoneWidth, height: zoneHeight },
      headerHeight: r.zoneHeader * card.height,
      labelPoint: {
        x: zoneX + zoneWidth / 2,
        y: (r.zoneHeader * card.height) / 2,
      },
      childIds: [],
      childGroupIds: zone.groups.map((group) => group.spec.id),
    });

    cursorY = Math.max(cursorY, zoneHeight);
    zoneX += zoneWidth + r.zoneGap * card.width;
  }

  for (const band of request.bands) {
    const bandHeight = (r.bandHeader + 1 + r.bandPadY * 2) * card.height;
    const bandY = cursorY + r.bandGap * card.height;
    const count = band.items.length;
    const itemWidth = Math.min(
      card.width,
      (width - r.bandPadX * 2 * card.width - Math.max(0, count - 1) * r.itemGapX * card.width) /
        Math.max(1, count),
    );
    headerBands.push({ x: 0, y: bandY, width, height: r.bandHeader * card.height });

    band.items.forEach((item, index) => {
      // 条目数与分区数一致时逐列对齐分区中心，否则等距散布后整体居中
      const alignToZones = count === zoneCenters.length;
      const rawSpread =
        count > 1 ? (width - r.bandPadX * 2 * card.width - count * itemWidth) / (count - 1) : 0;
      const spread = Math.min(rawSpread, itemWidth * 2);
      const bandInset = r.bandPadX * card.width + (rawSpread - spread) / 2;
      const x = alignToZones
        ? zoneCenters[index]! - itemWidth / 2
        : bandInset + index * (itemWidth + spread);
      nodes.push({
        id: item.id,
        box: {
          x,
          y: bandY + (r.bandHeader + r.bandPadY) * card.height,
          width: itemWidth,
          height: card.height,
        },
      });
    });

    groups.push({
      id: band.id,
      label: band.label,
      box: { x: 0, y: bandY, width, height: bandHeight },
      headerHeight: r.bandHeader * card.height,
      labelPoint: { x: width / 2, y: bandY + (r.bandHeader * card.height) / 2 },
      childIds: band.items.map((item) => item.id),
    });

    cursorY = bandY + bandHeight;
  }

  const boxes = new Map(nodes.map((node) => [node.id, node.box]));
  // 卡片与标题带都是障碍：走线不得穿过任何标题文字
  const obstacles: Rect[] = [...boxes.values()];
  const edges: EngineEdge[] = [];
  for (const edge of request.edges) {
    const from = boxes.get(edge.from);
    const to = boxes.get(edge.to);
    if (!from || !to) continue;
    const points = routeBetween(from, to, obstacles, headerBands);
    const result: EngineEdge = { id: edge.id, from: edge.from, to: edge.to, points };
    if (edge.label) {
      result.label = edge.label;
      result.labelPoint = pointAtPath(points, 0.5);
    }
    edges.push(result);
  }

  const layout: EngineLayout = { nodes, edges, groups, width, height: cursorY };
  return scaleToFit(layout, request.area);
}

/** 卡片被文字下限顶宽时，整幅等比缩小，保证不越出内容区。 */
function scaleToFit(layout: EngineLayout, area: { width: number; height: number }): EngineLayout {
  const scale = Math.min(1, area.width / Math.max(layout.width, 1), area.height / Math.max(layout.height, 1));
  if (scale >= 1) return layout;

  const box = (rect: { x: number; y: number; width: number; height: number }) => ({
    x: rect.x * scale,
    y: rect.y * scale,
    width: rect.width * scale,
    height: rect.height * scale,
  });

  return {
    nodes: layout.nodes.map((node) => ({ ...node, box: box(node.box) })),
    groups: layout.groups.map((group) => ({
      ...group,
      box: box(group.box),
      labelPoint: group.labelPoint
        ? { x: group.labelPoint.x * scale, y: group.labelPoint.y * scale }
        : undefined,
    })),
    edges: layout.edges.map((edge) => ({
      ...edge,
      points: edge.points.map((point) => ({ x: point.x * scale, y: point.y * scale })),
      labelPoint: edge.labelPoint
        ? { x: edge.labelPoint.x * scale, y: edge.labelPoint.y * scale }
        : undefined,
    })),
    width: layout.width * scale,
    height: layout.height * scale,
  };
}
