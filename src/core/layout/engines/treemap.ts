import { treemap as d3treemap } from 'd3-hierarchy';
import type { EngineGroup, EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy, sumValues } from './hierarchy.js';

const PADDING = 3;
/** 父级顶部留白：给分组标题留一行。 */
const PADDING_TOP = 24;

/** 矩形树图：按数值占比切分画面，内部节点作为容器，末端节点作为卡片。 */
export function layoutTreemap(request: TreeRequest): EngineLayout {
  const root = buildHierarchy(request.nodes);
  const sized = sumValues(root);
  const layout = d3treemap<TreeNodeSpec>()
    .size([request.area.width, request.area.height])
    .padding(PADDING)
    .paddingTop(PADDING_TOP)(sized);

  const nodes: EngineNode[] = layout.leaves().map((node) => ({
    id: node.data.id,
    box: {
      x: node.x0,
      y: node.y0,
      width: Math.max(0, node.x1 - node.x0),
      height: Math.max(0, node.y1 - node.y0),
    },
  }));

  const groups: EngineGroup[] = layout
    .descendants()
    .filter((node) => node.children && node.data.id !== '__root__')
    .map((node) => ({
      id: node.data.id,
      label: node.data.label,
      box: {
        x: node.x0,
        y: node.y0,
        width: Math.max(0, node.x1 - node.x0),
        height: Math.max(0, node.y1 - node.y0),
      },
      childIds: node.children!.map((child) => child.data.id),
    }));

  return { nodes, edges: [], groups, width: request.area.width, height: request.area.height };
}
