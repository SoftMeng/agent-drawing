import type { Graphviz } from '@hpcc-js/wasm-graphviz';
import type { EngineEdge, EngineGroup, EngineLayout, EngineNode, EngineRequest, LayoutEngine } from './types.js';
import { buildDot, type DotSource } from './dot.js';
import { parseGraphviz, type GraphvizGeometry } from './graphviz-json.js';
import { nextFit, type NodeSize, type Spacing } from './fit.js';
import { groupMembership } from './membership.js';
import { fail } from '../../errors.js';

/** 基准间距（点）：同层 34，层间 78。密度档位在此基础上缩放。 */
const BASE_NODESEP = 34;
const BASE_RANKSEP = 78;
/** 撑满目标区域的迭代轮数。 */
const FIT_ROUNDS = 10;

let instance: Graphviz | undefined;
let loadError: string | undefined;

try {
  const wasm = await import('@hpcc-js/wasm-graphviz');
  instance = await wasm.Graphviz.load();
} catch (error) {
  loadError = error instanceof Error ? error.message : String(error);
}

function invert(map: Map<string, string>): Map<string, string> {
  const reversed = new Map<string, string>();
  for (const [key, value] of map) reversed.set(value, key);
  return reversed;
}

function toEngineLayout(geometry: GraphvizGeometry, dot: DotSource, request: EngineRequest): EngineLayout {
  const nodeIdByName = invert(dot.nodeNames);
  const groupIdByName = invert(dot.groupNames);
  const membership = groupMembership(request.groups);
  const groupSpecs = new Map(request.groups.map((group) => [group.id, group]));

  const nodes: EngineNode[] = geometry.nodes.map((node) => {
    const id = nodeIdByName.get(node.name) ?? node.name;
    const result: EngineNode = { id, box: node.box };
    const groupId = membership.get(id);
    if (groupId) result.groupId = groupId;
    return result;
  });

  const groups: EngineGroup[] = geometry.groups.map((group) => {
    const id = groupIdByName.get(group.name) ?? group.name;
    const spec = groupSpecs.get(id);
    const result: EngineGroup = { id, box: group.box, childIds: spec?.childIds ?? [] };
    if (spec?.label) result.label = spec.label;
    if (spec?.parentId) result.parentId = spec.parentId;
    if (group.labelPoint) result.labelPoint = group.labelPoint;
    return result;
  });

  const edges: EngineEdge[] = geometry.edges.map((edge, index) => {
    const spec = dot.edgeNames[index];
    const result: EngineEdge = {
      id: spec?.id ?? `e${index}`,
      from: nodeIdByName.get(edge.tail) ?? edge.tail,
      to: nodeIdByName.get(edge.head) ?? edge.head,
      points: edge.points,
    };
    if (edge.label) result.label = edge.label;
    if (edge.labelPoint) result.labelPoint = edge.labelPoint;
    return result;
  });

  return { nodes, edges, groups, width: geometry.width, height: geometry.height };
}

function layoutWithGraphviz(request: EngineRequest): EngineLayout {
  if (!instance) {
    fail(
      'LAYOUT_ENGINE_UNAVAILABLE',
      `Graphviz 布局引擎不可用：${loadError ?? '未知原因'}`,
      '重装依赖：npm install agent-draw',
    );
  }
  const engine = instance;

  let spacing: Spacing = {
    nodesep: BASE_NODESEP * request.spacing.node,
    ranksep: BASE_RANKSEP * request.spacing.layer,
  };
  let sizes: NodeSize[] = request.nodes.map((node) => ({
    width: node.width,
    height: node.height,
    minWidth: node.minWidth,
    minHeight: node.minHeight,
  }));

  const build = () => buildDot({ ...request, nodes: request.nodes.map((node, index) => ({ ...node, ...sizes[index] })) }, spacing);
  let dot = build();
  let geometry = parseGraphviz(engine.layout(dot.source, 'json', 'dot'));

  for (let round = 0; round < FIT_ROUNDS; round += 1) {
    const action = nextFit({
      spacing,
      sizes,
      measured: geometry,
      area: request.area,
      rankdir: request.rankdir,
    });
    if (action.kind === 'done') break;
    if (action.kind === 'spacing') spacing = action.spacing;
    else sizes = action.sizes;
    dot = build();
    geometry = parseGraphviz(engine.layout(dot.source, 'json', 'dot'));
  }

  return toEngineLayout(geometry, dot, request);
}

export function graphvizEngine(): LayoutEngine {
  return { name: 'graphviz', layout: layoutWithGraphviz };
}
