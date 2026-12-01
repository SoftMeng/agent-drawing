import type { ArchData, DiagramData, DiagramItem, GraphData, TableData } from './types.js';
import { dataShapeOf, type DiagramType } from './charts/registry.js';
import { AppError } from './errors.js';
import { emptyRepairs, type RepairLog } from './repair.js';

/**
 * 结构层：决定「这份数据画成哪种结构」。
 *
 * 字段缺失时从 items 兜底出结构载荷 —— 这是换一种结构解释同一批数据，不是修复；
 * 修复是字段级的事（见 repair.ts）。两层分开，图丑时能分清是数据坏了还是结构选错了。
 */
export function deriveStructure(
  data: DiagramData,
  type: DiagramType,
): { data: DiagramData; repairs: RepairLog } {
  const repairs = emptyRepairs();
  const shape = dataShapeOf(type);
  const items = data.items ?? [];

  if (shape === 'table') {
    const tableData = data.tableData?.headers?.length ? data.tableData : undefined;
    const resolved = tableData ?? deriveTable(items);
    if (!resolved.rows.length) {
      throw new AppError('EMPTY_DATA', 'Table 类型需要至少一行数据。', '补充对比内容后重试。');
    }
    return { data: { ...data, tableData: resolved }, repairs };
  }

  if (shape === 'graph') {
    const graphData = data.graphData?.nodes?.length ? data.graphData : undefined;
    const resolved = graphData ? repairGraph(graphData, repairs) : deriveGraph(items);
    if (!resolved.nodes.length) {
      throw new AppError('EMPTY_DATA', 'Universal 类型需要至少一个节点。', '补充节点内容后重试。');
    }
    return { data: { ...data, graphData: resolved }, repairs };
  }

  if (shape === 'arch') {
    const archData = data.archData?.zones?.length ? data.archData : undefined;
    const resolved = archData ?? deriveArch(items);
    if (!resolved.zones.length) {
      throw new AppError('EMPTY_DATA', 'Architecture 类型需要至少一个分区。', '补充分区内容后重试。');
    }
    return { data: { ...data, archData: resolved }, repairs };
  }

  if (items.length === 0) {
    throw new AppError(
      'EMPTY_DATA',
      '没有可绘制的内容：AI 返回的条目为空。',
      '换一种描述，或用 --type 指定图表类型后重试。',
    );
  }

  return { data, repairs };
}

/**
 * 图结构自洽：指向不存在节点的边是废数据。
 * 留着它，图引擎会凭空造出一个用户没写的节点 —— 那是臆造数据。
 */
function repairGraph(graph: GraphData, repairs: RepairLog): GraphData {
  const ids = new Set(graph.nodes.map((node) => node.id));
  const edges = graph.edges.filter((edge) => {
    const linked = ids.has(edge.from) && ids.has(edge.to);
    if (!linked) repairs.danglingEdges += 1;
    return linked;
  });
  return edges.length === graph.edges.length ? graph : { ...graph, edges };
}

/** 用 items 的 group 字段兜底成对比表。 */
export function deriveTable(items: DiagramItem[]): TableData {
  const groups = new Map<string, string[]>();
  for (const item of items) {
    const key = item.group ?? item.label;
    const bucket = groups.get(key) ?? [];
    bucket.push(item.description ?? item.label);
    groups.set(key, bucket);
  }
  return {
    headers: ['项目', '说明'],
    rows: [...groups.entries()].map(([name, values]) => [name, values.join('、')]),
  };
}

/** 用 items 兜底成线性流程图。 */
export function deriveGraph(items: DiagramItem[]): GraphData {
  return {
    nodes: items.map((item, index) => ({
      id: item.id,
      label: item.label,
      description: item.description,
      type: index === 0 ? 'start' : index === items.length - 1 ? 'end' : 'process',
    })),
    edges: items.slice(0, -1).map((item, index) => ({ from: item.id, to: items[index + 1]!.id })),
  };
}

/** 用 items 兜底成单分区架构图。 */
export function deriveArch(items: DiagramItem[]): ArchData {
  return {
    zones: [
      {
        id: 'zone-1',
        label: '核心能力',
        groups: [
          {
            id: 'group-1',
            label: '',
            items: items.map((item) => ({ id: item.id, label: item.label, description: item.description })),
          },
        ],
      },
    ],
    bands: [],
    edges: [],
  };
}
