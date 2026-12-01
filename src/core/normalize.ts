import type { DiagramData } from './types.js';
import type { DiagramType } from './charts/registry.js';
import { repairData, mergeRepairs, type RepairLog } from './repair.js';
import { deriveStructure } from './derive.js';

/**
 * 数据准备：字段级修复 → 结构兜底。
 *
 * 修复层只改字段，结构层只补结构。两层分开，图丑时能分清是「数据修坏了」还是「结构选错了」。
 * 可判定条款见 docs/规格/数据契约.md。
 */
export function normalizeData(data: DiagramData, type: DiagramType): DiagramData {
  return normalizeDetailed(data, type).data;
}

/** 带修复计数的数据准备：修了什么、改了多少都算数。 */
export function normalizeDetailed(
  data: DiagramData,
  type: DiagramType,
): { data: DiagramData; repairs: RepairLog } {
  const { data: repaired, repairs: itemRepairs } = repairData(data);
  const { data: derived, repairs: structureRepairs } = deriveStructure(repaired, type);
  return { data: derived, repairs: mergeRepairs(itemRepairs, structureRepairs) };
}
