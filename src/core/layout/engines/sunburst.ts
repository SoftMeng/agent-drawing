import { partition as d3partition } from 'd3-hierarchy';
import type { EngineLayout, EngineNode } from './types.js';
import type { TreeNodeSpec, TreeRequest } from './tree-types.js';
import { buildHierarchy, sumValues } from './hierarchy.js';

/** 内圈留白比例：中心放总标题。 */
const HUB_RATIO = 0.32;

/**
 * 旭日图：中心是根，每一圈是一层子级。
 * 根所在的环带收成中心圆，其余环带按深度均分半径。
 */
export function layoutSunburst(request: TreeRequest): EngineLayout {
  const root = sumValues(buildHierarchy(request.nodes));
  const radius = Math.min(request.area.width, request.area.height) / 2;
  const hub = radius * HUB_RATIO;
  const layout = d3partition<TreeNodeSpec>().size([Math.PI * 2, radius - hub])(root);

  const cx = request.area.width / 2;
  const cy = request.area.height / 2;

  const baseY = layout.y1;
  const maxY = Math.max(...layout.descendants().map((node) => node.y1));
  const scale = (radius - hub) / Math.max(1e-6, maxY - baseY);

  const nodes: EngineNode[] = layout.descendants().map((node) => {
    const isRoot = node === layout;
    const r0 = isRoot ? 0 : hub + (node.y0 - baseY) * scale;
    const r1 = isRoot ? hub : hub + (node.y1 - baseY) * scale;
    const mid = (node.x0 + node.x1) / 2;
    return {
      id: node.data.id,
      box: {
        x: cx + Math.cos(mid) * r0 - (r1 - r0) / 2,
        y: cy + Math.sin(mid) * r0 - (r1 - r0) / 2,
        width: r1 - r0,
        height: r1 - r0,
      },
      arc: { cx, cy, r0, r1, a0: node.x0, a1: node.x1 },
    };
  });

  return { nodes, edges: [], groups: [], width: request.area.width, height: request.area.height };
}
