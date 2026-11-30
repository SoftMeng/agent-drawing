import type { EngineGroupSpec } from './types.js';

/** 节点 → 所属分组（最近的一层祖先）。分组是成员关系的唯一事实源。 */
export function groupMembership(groups: EngineGroupSpec[]): Map<string, string> {
  const owner = new Map<string, string>();
  for (const group of groups) {
    for (const nodeId of group.childIds) {
      if (!owner.has(nodeId)) owner.set(nodeId, group.id);
    }
  }
  return owner;
}
