import { stratify, type HierarchyNode } from 'd3-hierarchy';
import type { TreeNodeSpec } from './tree-types.js';
import { fail } from '../../errors.js';

const VIRTUAL_ROOT = '__root__';

/**
 * 层级求和：内部节点的面积等于子级之和，叶子缺省按 1 计。
 * 虚拟根只做容器，不占面积。
 */
export function sumValues(root: HierarchyNode<TreeNodeSpec>): HierarchyNode<TreeNodeSpec> {
  root.each((node) => {
    node.data.value = node.data.value ?? (node.children && node.children.length > 0 ? 0 : 1);
  });
  return root.sum((node) => node.value ?? 0);
}

/**
 * 扁平条目 → 层级树。
 * 父节点不存在的条目提升为根；多根时补一个虚拟根，保证树形唯一。
 */
export function buildHierarchy(nodes: TreeNodeSpec[]): HierarchyNode<TreeNodeSpec> {
  const ids = new Set(nodes.map((node) => node.id));
  // 父节点不存在的条目提升为根，不丢弃
  const usable = nodes.map((node) =>
    node.parentId && !ids.has(node.parentId) ? { ...node, parentId: undefined } : node,
  );
  const roots = usable.filter((node) => !node.parentId);

  const prepared: TreeNodeSpec[] =
    roots.length <= 1
      ? usable
      : [
          { id: VIRTUAL_ROOT, label: '' },
          ...usable.map((node) => (node.parentId ? node : { ...node, parentId: VIRTUAL_ROOT })),
        ];

  try {
    return stratify<TreeNodeSpec>()
      .id((node) => node.id)
      .parentId((node) => node.parentId ?? null)(prepared);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    fail('INVALID_HIERARCHY', `层级数据无法构成树：${message}`, '检查 parentId 是否成环、缺失或重复。');
  }
}
