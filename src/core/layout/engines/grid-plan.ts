import type { GridGroupSpec, GridRequest, GridZoneSpec } from './grid-types.js';
import { clamp } from '../../design/tokens.js';

/**
 * 矩阵布局的度量与尺寸求解。
 * 全部以卡片尺寸为比例量 —— 卡片多大，间距与标题带就跟着多大。
 * 整幅布局对卡片尺寸因此是线性的，可以一次解出「恰好填满内容区」的卡片尺寸。
 */
const RATIO = {
  itemGapX: 0.16,
  itemGapY: 0.28,
  groupPadX: 0.22,
  groupPadY: 0.3,
  groupHeader: 0.62,
  groupGap: 0.4,
  zonePadX: 0.26,
  zonePadY: 0.4,
  zoneHeader: 0.7,
  zoneGap: 0.32,
  bandPadX: 0.26,
  bandPadY: 0.35,
  bandHeader: 0.62,
  bandGap: 0.5,
} as const;

const MAX_CARD_W = 300;
const MAX_CARD_H = 130;

export interface Ratios {
  itemGapX: number;
  itemGapY: number;
  groupPadX: number;
  groupPadY: number;
  groupHeader: number;
  groupGap: number;
  zonePadX: number;
  zonePadY: number;
  zoneHeader: number;
  zoneGap: number;
  bandPadX: number;
  bandPadY: number;
  bandHeader: number;
  bandGap: number;
}

export interface GroupPlan {
  spec: GridGroupSpec;
  columns: number;
  rows: number;
  /** 相对卡片宽/高的系数 */
  widthRatio: number;
  heightRatio: number;
}

export interface ZonePlan {
  spec: GridZoneSpec;
  groups: GroupPlan[];
  /** 分组的排布列数 */
  columns: number;
  widthRatio: number;
  heightRatio: number;
}

export function ratios(spacing: number): Ratios {
  return {
    ...RATIO,
    itemGapX: RATIO.itemGapX * spacing,
    itemGapY: RATIO.itemGapY * spacing,
    groupGap: RATIO.groupGap * spacing,
    zoneGap: RATIO.zoneGap * spacing,
    bandGap: RATIO.bandGap * spacing,
  };
}

/**
 * 分组在分区里的排布列数。
 * 一两个分组读作层次，纵向堆叠；三个以上是并列子系统，排网格才不会把分区拉成长条。
 */
export function zoneColumns(count: number): number {
  if (count <= 2) return 1;
  return Math.ceil(Math.sqrt(count));
}

/**
 * 组内条目列数：默认纵向清单；被提升的分组排成矩阵（接近正方形）。
 * 无标题的分组一律纵向清单。调用方显式指定的列数优先。
 */
function columnsOf(group: GridGroupSpec, promoted: Set<string>): number {
  const count = group.items.length;
  if (count === 0) return 1;
  if (group.columns) return clamp(group.columns, 1, count);
  if (!group.label || count <= 2) return 1;
  return promoted.has(group.id) ? Math.ceil(Math.sqrt(count)) : 1;
}

function groupWidthRatio(group: GroupPlan, r: Ratios): number {
  return group.columns + (group.columns - 1) * r.itemGapX + r.groupPadX * 2;
}

function groupHeightRatio(group: GroupPlan, r: Ratios): number {
  const header = group.spec.label ? r.groupHeader : 0;
  return header + group.rows + (group.rows - 1) * r.itemGapY + r.groupPadY * 2;
}

/** 分组按列数切成若干行。 */
export function groupRows(groups: GroupPlan[], columns: number): GroupPlan[][] {
  const count = Math.max(1, columns);
  const rows: GroupPlan[][] = [];
  groups.forEach((group, index) => {
    const row = Math.floor(index / count);
    rows[row] = rows[row] ?? [];
    rows[row]!.push(group);
  });
  return rows;
}

/** 分组按列数切成若干列（纵向堆叠）。 */
export function groupColumns(groups: GroupPlan[], columns: number): GroupPlan[][] {
  const count = Math.max(1, columns);
  const cols: GroupPlan[][] = Array.from({ length: count }, () => []);
  groups.forEach((group, index) => cols[index % count]!.push(group));
  return cols;
}

/** 分区宽度：取最宽一行。 */
export function zoneWidthRatio(groups: GroupPlan[], columns: number, r: Ratios): number {
  const widest = Math.max(
    0,
    ...groupRows(groups, columns).map(
      (row) =>
        row.reduce((sum, group) => sum + groupWidthRatio(group, r), 0) +
        Math.max(0, row.length - 1) * r.groupGap,
    ),
  );
  return widest + r.zonePadX * 2;
}

/** 分区高度：取最高一列。 */
export function zoneHeightRatio(groups: GroupPlan[], columns: number, r: Ratios): number {
  const tallest = Math.max(
    0,
    ...groupColumns(groups, columns).map(
      (column) =>
        column.reduce((sum, group) => sum + groupHeightRatio(group, r), 0) +
        Math.max(0, column.length - 1) * r.groupGap,
    ),
  );
  return r.zoneHeader + tallest + r.zonePadY * 2;
}

export function planZones(request: GridRequest, r: Ratios, promoted: Set<string>): ZonePlan[] {
  return request.zones.map((zone) => {
    const groups = zone.groups.map((group) => {
      const columns = columnsOf(group, promoted);
      const plan: GroupPlan = {
        spec: group,
        columns,
        rows: Math.max(1, Math.ceil(group.items.length / columns)),
        widthRatio: 0,
        heightRatio: 0,
      };
      plan.widthRatio = groupWidthRatio(plan, r);
      plan.heightRatio = groupHeightRatio(plan, r);
      return plan;
    });
    // 分区列数按分组数推断：1~2 个分组纵向堆叠，3 个以上排成接近方形的网格
    const columns = zone.columns ?? zoneColumns(groups.length);
    return {
      spec: zone,
      groups,
      columns,
      widthRatio: zoneWidthRatio(groups, columns, r),
      heightRatio: zoneHeightRatio(groups, columns, r),
    };
  });
}

/** 解出恰好填满内容区的卡片尺寸。 */
export function solveCardSize(
  request: GridRequest,
  r: Ratios,
  plans: ZonePlan[],
): { width: number; height: number } {
  const widthRatio =
    plans.reduce((sum, zone) => sum + zone.widthRatio, 0) + Math.max(0, plans.length - 1) * r.zoneGap;
  const zoneHeight = Math.max(0, ...plans.map((zone) => zone.heightRatio));
  const bandHeight = request.bands.length * (r.bandHeader + 1 + r.bandPadY * 2);
  const heightRatio = zoneHeight + (request.bands.length > 0 ? r.bandGap + bandHeight : 0);

  const items = request.zones.flatMap((zone) => zone.groups.flatMap((group) => group.items));
  const minWidth = Math.max(0, ...items.map((item) => item.minWidth));
  const minHeight = Math.max(0, ...items.map((item) => item.minHeight));

  return {
    width: clamp(widthRatio > 0 ? request.area.width / widthRatio : minWidth, minWidth, MAX_CARD_W),
    height: clamp(heightRatio > 0 ? request.area.height / heightRatio : minHeight, minHeight, MAX_CARD_H),
  };
}

/** 分组是否还能被提升：调用方没指定列数、三条目以上、且尚未提升。 */
function promotable(plan: GroupPlan, promoted: Set<string>): boolean {
  return (
    !promoted.has(plan.spec.id) &&
    !plan.spec.columns &&
    plan.spec.items.length >= 3
  );
}

/**
 * 布局求解：分组先全按纵向清单解高度；卡片高度被下限顶住（内容放不下）时，
 * 把最高分区里条目最多的分组升成矩阵再解，直到放得下或没有可提升的分组。
 * 矩阵列数因此由画布高度决定，而不是拍脑袋的规则。
 */
export function planLayout(
  request: GridRequest,
  r: Ratios,
): { plans: ZonePlan[]; card: { width: number; height: number } } {
  const promoted = new Set<string>();
  let plans = planZones(request, r, promoted);
  let card = solveCardSize(request, r, plans);
  const minHeight = Math.max(
    0,
    ...request.zones.flatMap((zone) =>
      zone.groups.flatMap((group) => group.items.map((item) => item.minHeight)),
    ),
    ...request.bands.flatMap((band) => band.items.map((item) => item.minHeight)),
  );

  for (;;) {
    const zoneHeight = Math.max(0, ...plans.map((zone) => zone.heightRatio));
    const bandHeight = request.bands.length * (r.bandHeader + 1 + r.bandPadY * 2);
    const total = zoneHeight + (request.bands.length > 0 ? r.bandGap + bandHeight : 0);
    if (total * minHeight <= request.area.height + 0.5) break;

    // 按分区整档提升：同一分区里的分组保持同一种形状
    const tallest = [...plans]
      .filter((zone) => zone.groups.some((group) => promotable(group, promoted)))
      .sort((a, b) => b.heightRatio - a.heightRatio)[0];
    if (!tallest) break;
    for (const group of tallest.groups) {
      if (promotable(group, promoted)) promoted.add(group.spec.id);
    }
    plans = planZones(request, r, promoted);
    card = solveCardSize(request, r, plans);
  }
  return { plans, card };
}
