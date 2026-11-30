import { pack as d3pack } from 'd3-hierarchy';
import type { EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy, sumValues } from './hierarchy.js';

/** 圆之间的最小间隙。 */
const PADDING = 6;

/**
 * 气泡层级图：圆面积表示占比，父级圆是子级圆的容器。
 * 盒子即圆的外接正方形，绘图时由盒心与半宽还原半径。
 */
export function layoutPack(request: TreeRequest): EngineLayout {
  const root = sumValues(buildHierarchy(request.nodes));
  const layout = d3pack<TreeNodeSpec>()
    .size([request.area.width, request.area.height])
    .padding(PADDING)(root);

  const nodes: EngineNode[] = layout.descendants().map((node) => ({
    id: node.data.id,
    box: {
      x: node.x - node.r,
      y: node.y - node.r,
      width: node.r * 2,
      height: node.r * 2,
    },
  }));

  return { nodes, edges: [], groups: [], width: request.area.width, height: request.area.height };
}
