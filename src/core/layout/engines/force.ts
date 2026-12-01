import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import type { EngineEdge, EngineLayout, EngineNode, EngineRequest } from './types.js';
import type { Rect } from '../../util/geometry.js';

interface ForceNode extends SimulationNodeDatum {
  id: string;
  width: number;
  height: number;
  x: number;
  y: number;
}

/** 迭代轮数：固定轮数输出固定结果，同输入同输出。 */
const TICKS = 220;

/**
 * 力导向布局：斥力把节点推开，连力把相连的节点拉近，碰撞保证不重叠。
 * 迭代固定轮数后停止，结果可复现。
 */
export function layoutForce(request: EngineRequest): EngineLayout {
  const nodes: ForceNode[] = request.nodes.map((node, index) => ({
    id: node.id,
    width: node.width,
    height: node.height,
    // 初始按网格铺开：全部叠在中心会收敛成一点
    x: request.area.x + ((index % 6) + 0.5) * 140,
    y: request.area.y + (Math.floor(index / 6) + 0.5) * 140,
  }));
  const index = new Map(nodes.map((node) => [node.id, node]));
  const links = request.edges
    .filter((edge) => index.has(edge.from) && index.has(edge.to))
    .map((edge) => ({ source: edge.from, target: edge.to }));

  const centerX = request.area.x + request.area.width / 2;
  const centerY = request.area.y + request.area.height / 2;
  const simulation = forceSimulation<ForceNode>(nodes)
    .force('charge', forceManyBody<ForceNode>().strength(-340 * request.spacing.node))
    .force(
      'link',
      forceLink<ForceNode, SimulationLinkDatum<ForceNode>>(links)
        .id((node) => node.id)
        .distance(104 * request.spacing.node)
        .strength(0.32),
    )
    .force(
      'collide',
      forceCollide<ForceNode>().radius((node) => Math.max(node.width, node.height) * 0.55 + 12),
    )
    .force('center', forceCenter(centerX, centerY))
    .stop();
  simulation.tick(TICKS);

  const engineNodes: EngineNode[] = nodes.map((node) => ({
    id: node.id,
    box: {
      x: node.x - node.width / 2,
      y: node.y - node.height / 2,
      width: node.width,
      height: node.height,
    },
  }));

  // d3-force 初始化后会把 source/target 换成节点对象，两种形态都要认
  const resolve = (value: string | number | ForceNode): ForceNode =>
    typeof value === 'object' ? value : index.get(String(value))!;

  const engineEdges: EngineEdge[] = links.map((link, order) => {
    const from = resolve(link.source);
    const to = resolve(link.target);
    const spec = request.edges[order];
    return {
      id: spec?.id ?? `e${order}`,
      from: from.id,
      to: to.id,
      points: [
        { x: from.x, y: from.y },
        { x: to.x, y: to.y },
      ],
      label: spec?.label,
    };
  });

  return fitToArea(
    { nodes: engineNodes, edges: engineEdges, groups: [], width: 0, height: 0 },
    request.area,
  );
}

/** 把整幅图等比缩放平移到内容区：既不越界，也尽量撑满。 */
function fitToArea(layout: EngineLayout, area: Rect): EngineLayout {
  if (layout.nodes.length === 0) return layout;

  const left = Math.min(...layout.nodes.map((node) => node.box.x));
  const right = Math.max(...layout.nodes.map((node) => node.box.x + node.box.width));
  const top = Math.min(...layout.nodes.map((node) => node.box.y));
  const bottom = Math.max(...layout.nodes.map((node) => node.box.y + node.box.height));
  const width = right - left;
  const height = bottom - top;
  const scale = Math.min(area.width / Math.max(width, 1), area.height / Math.max(height, 1), 1.6);
  const offsetX = area.x + (area.width - width * scale) / 2 - left * scale;
  const offsetY = area.y + (area.height - height * scale) / 2 - top * scale;

  const move = (x: number, y: number) => ({ x: x * scale + offsetX, y: y * scale + offsetY });

  return {
    nodes: layout.nodes.map((node) => ({
      ...node,
      box: {
        x: node.box.x * scale + offsetX,
        y: node.box.y * scale + offsetY,
        width: node.box.width * scale,
        height: node.box.height * scale,
      },
    })),
    edges: layout.edges.map((edge) => ({
      ...edge,
      points: edge.points.map((point) => move(point.x, point.y)),
    })),
    groups: [],
    width: area.width,
    height: area.height,
  };
}
