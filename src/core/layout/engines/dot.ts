import type { EngineGroupSpec, EngineRequest } from './types.js';
import { groupMembership } from './membership.js';

const PT_PER_INCH = 72;
/** 分组框内边距（点）：给子节点留出呼吸感。 */
const CLUSTER_MARGIN = 16;

export interface DotSpacing {
  /** 同层节点间距（点） */
  nodesep: number;
  /** 层间距（点） */
  ranksep: number;
}

export interface DotSource {
  source: string;
  /** 我们的节点 id → DOT 节点名 */
  nodeNames: Map<string, string>;
  /** 我们的分组 id → DOT cluster 名 */
  groupNames: Map<string, string>;
  /** 按发射顺序记录的边，用于把 Graphviz 的输出对回我们的边 id */
  edgeNames: { id: string; tail: string; head: string }[];
}

/** 我们以 px 思考，Graphviz 以英寸计尺寸，按 1px = 1pt 折算。 */
function inches(points: number): string {
  return String(Number((points / PT_PER_INCH).toFixed(4)));
}

function quote(text: string): string {
  return `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`;
}

/**
 * 语义契约 → DOT 源码。
 * DOT 由我们生成而非 AI 直出：模型写不出 graphviz 的尺寸与间距参数。
 */
export function buildDot(request: EngineRequest, spacing: DotSpacing): DotSource {
  const nodeNames = new Map<string, string>();
  const nodeSpecs = new Map<string, { width: number; height: number }>();
  request.nodes.forEach((node, index) => {
    nodeNames.set(node.id, `n${index}`);
    nodeSpecs.set(node.id, { width: node.width, height: node.height });
  });

  const groupNames = new Map<string, string>();
  request.groups.forEach((group, index) => groupNames.set(group.id, `cluster_c${index}`));

  const childrenByParent = new Map<string, EngineGroupSpec[]>();
  for (const group of request.groups) {
    const key = group.parentId ?? '';
    const list = childrenByParent.get(key) ?? [];
    list.push(group);
    childrenByParent.set(key, list);
  }

  const owner = groupMembership(request.groups);

  const lines: string[] = ['digraph G {'];
  const edgeNames: DotSource['edgeNames'] = [];

  const sameRank = request.groups.some((group) => group.sameRank);
  lines.push(
    `  graph [rankdir=${request.rankdir}, nodesep=${inches(spacing.nodesep)}, ` +
      `ranksep=${inches(spacing.ranksep)}, margin=0, splines=polyline, compound=true` +
      `${sameRank ? ', newrank=true' : ''}];`,
  );
  lines.push('  node [shape=box, fixedsize=true, label="", fontsize=14];');
  lines.push('  edge [fontsize=14];');

  const emitNode = (nodeId: string, pad: string) => {
    const name = nodeNames.get(nodeId);
    const spec = nodeSpecs.get(nodeId);
    if (!name || !spec) return;
    lines.push(`${pad}${name} [width=${inches(spec.width)}, height=${inches(spec.height)}];`);
  };

  const emitGroup = (group: EngineGroupSpec, depth: number) => {
    const pad = '  '.repeat(depth);
    lines.push(`${pad}subgraph ${groupNames.get(group.id)} {`);
    if (group.label) lines.push(`${pad}  label=${quote(group.label)};`);
    lines.push(`${pad}  margin=${CLUSTER_MARGIN};`);
    if (group.sameRank) lines.push(`${pad}  rank=same;`);
    for (const child of childrenByParent.get(group.id) ?? []) emitGroup(child, depth + 1);
    for (const nodeId of group.childIds) emitNode(nodeId, `${pad}  `);
    lines.push(`${pad}}`);
  };

  for (const group of childrenByParent.get('') ?? []) emitGroup(group, 1);

  for (const node of request.nodes) {
    if (!owner.has(node.id)) emitNode(node.id, '  ');
  }

  for (const edge of request.edges) {
    const from = nodeNames.get(edge.from);
    const to = nodeNames.get(edge.to);
    if (!from || !to) continue;
    const label = edge.label ? ` [label=${quote(edge.label)}]` : '';
    lines.push(`  ${from} -> ${to}${label};`);
    edgeNames.push({ id: edge.id, tail: from, head: to });
  }

  lines.push('}');
  return { source: lines.join('\n'), nodeNames, groupNames, edgeNames };
}
