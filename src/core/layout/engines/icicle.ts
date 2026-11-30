import { partition as d3partition } from 'd3-hierarchy';
import type { EngineGroup, EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy, sumValues } from './hierarchy.js';

/** 层级色带高度：内部节点只占一条标题带，末层叶子吃掉剩余高度。 */
const HEADER = 46;

/**
 * 冰锥图：根在最上一条横带，每向下一层就按占比纵向切分。
 * 上层是窄色带（写名字），下层是格子（写条目）。
 */
export function layoutIcicle(request: TreeRequest): EngineLayout {
  const root = sumValues(buildHierarchy(request.nodes));
  const layout = d3partition<TreeNodeSpec>().size([request.area.width, request.area.height])(root);
  const maxDepth = Math.max(0, root.height);

  const bandOf = (depth: number): { y0: number; y1: number } => {
    const y0 = depth * HEADER;
    const y1 = depth >= maxDepth ? request.area.height : (depth + 1) * HEADER;
    return { y0, y1 };
  };

  const nodes: EngineNode[] = layout.leaves().map((node) => {
    const band = bandOf(node.depth);
    return {
      id: node.data.id,
      box: {
        x: node.x0,
        y: band.y0,
        width: Math.max(0, node.x1 - node.x0),
        height: Math.max(0, band.y1 - band.y0),
      },
    };
  });

  const groups: EngineGroup[] = layout
    .descendants()
    .filter((node) => node.children && node.data.id !== '__root__')
    .map((node) => {
      const band = bandOf(node.depth);
      return {
        id: node.data.id,
        label: node.data.label,
        box: {
          x: node.x0,
          y: band.y0,
          width: Math.max(0, node.x1 - node.x0),
          height: Math.max(0, band.y1 - band.y0),
        },
        childIds: node.children!.map((child) => child.data.id),
      };
    });

  return {
    nodes,
    edges: [],
    groups,
    width: request.area.width,
    height: request.area.height,
  };
}
