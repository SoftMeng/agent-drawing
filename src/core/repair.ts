import type { DiagramData, DiagramItem } from './types.js';

const MAX_LABEL_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 160;

/**
 * 修复计数：改了什么、改了多少。
 * 只记计数不记明细 —— 明细不可测且体积大，计数能被单测逐条断言。
 */
export interface RepairLog {
  /** 空标题被兜底成默认标题 */
  titleDefaulted: boolean;
  /** 补了 id 的条目数 */
  idsAssigned: number;
  /** id 含空白被 trim 的条目数 */
  idsTrimmed: number;
  /** 主标题超限被截断的条目数 */
  labelsTruncated: number;
  /** 副标题超限被截断的条目数 */
  descriptionsTruncated: number;
  /** 重名的条目数（不改，只报） */
  duplicateIds: number;
  /** 指向不存在节点的边数（已丢弃） */
  danglingEdges: number;
}

/** 没修过任何东西时的计数。 */
export function emptyRepairs(): RepairLog {
  return {
    titleDefaulted: false,
    idsAssigned: 0,
    idsTrimmed: 0,
    labelsTruncated: 0,
    descriptionsTruncated: 0,
    duplicateIds: 0,
    danglingEdges: 0,
  };
}

/** 两段修复计数合并：数值相加，布尔取或。 */
export function mergeRepairs(a: RepairLog, b: RepairLog): RepairLog {
  return {
    titleDefaulted: a.titleDefaulted || b.titleDefaulted,
    idsAssigned: a.idsAssigned + b.idsAssigned,
    idsTrimmed: a.idsTrimmed + b.idsTrimmed,
    labelsTruncated: a.labelsTruncated + b.labelsTruncated,
    descriptionsTruncated: a.descriptionsTruncated + b.descriptionsTruncated,
    duplicateIds: a.duplicateIds + b.duplicateIds,
    danglingEdges: a.danglingEdges + b.danglingEdges,
  };
}

/**
 * 字段级修复：只做让图能渲染的事（补齐缺字段、统一形状、把非法值降级），
 * 不改结构、不改合法数据的语义、不删条目。
 *
 * 结构载荷缺失不在这里补 —— 那是结构层的职责（见 derive.ts）。
 */
export function repairData(data: DiagramData): { data: DiagramData; repairs: RepairLog } {
  const repairs = emptyRepairs();

  const title = (data.title ?? '').trim();
  if (!title) repairs.titleDefaulted = true;

  const seen = new Set<string>();
  const items = (data.items ?? []).map((item, index) => {
    const repaired = repairItem(item, index, repairs);
    if (seen.has(repaired.id)) repairs.duplicateIds += 1;
    seen.add(repaired.id);
    return repaired;
  });

  return { data: { ...data, title: title || 'Untitled', items }, repairs };
}

function repairItem(item: DiagramItem, index: number, repairs: RepairLog): DiagramItem {
  const rawId = item.id ?? '';
  const trimmed = rawId.trim();
  if (trimmed && trimmed !== rawId) repairs.idsTrimmed += 1;
  if (!trimmed) repairs.idsAssigned += 1;

  const label = truncate(item.label ?? '', MAX_LABEL_LENGTH, 'labelsTruncated', repairs);
  const description = item.description
    ? truncate(item.description, MAX_DESCRIPTION_LENGTH, 'descriptionsTruncated', repairs)
    : undefined;

  return { ...item, id: trimmed || `item-${index}`, label, description };
}

function truncate(
  text: string,
  max: number,
  counter: 'labelsTruncated' | 'descriptionsTruncated',
  repairs: RepairLog,
): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  repairs[counter] += 1;
  return `${trimmed.slice(0, max - 1)}…`;
}
