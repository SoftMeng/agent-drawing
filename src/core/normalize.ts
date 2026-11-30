import type { ArchData, DiagramData, DiagramItem, GraphData, TableData } from './types.js';
import { dataShapeOf, type DiagramType } from './charts/registry.js';
import { AppError } from './errors.js';

const MAX_LABEL_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 160;

/**
 * 清洗并补齐 LLM 产出：补 id、去重、裁剪超长文本、按数据类型兜底。
 * 空数据直接报错 —— 绝不渲染出一张空白图。
 */
export function normalizeData(data: DiagramData, type: DiagramType): DiagramData {
  const title = (data.title ?? '').trim() || 'Untitled';
  const items = (data.items ?? []).map((item, index) => normalizeItem(item, index));

  const tableData = data.tableData?.headers?.length ? data.tableData : undefined;
  const graphData = data.graphData?.nodes?.length ? data.graphData : undefined;
  const archData = data.archData?.zones?.length ? data.archData : undefined;

  if (dataShapeOf(type) === 'table') {
    const resolved = tableData ?? deriveTable(items);
    if (!resolved.rows.length) {
      throw new AppError('EMPTY_DATA', 'Table 类型需要至少一行数据。', '补充对比内容后重试。');
    }
    return { ...data, title, items, tableData: resolved };
  }

  if (dataShapeOf(type) === 'graph') {
    const resolved = graphData ?? deriveGraph(items);
    if (!resolved.nodes.length) {
      throw new AppError('EMPTY_DATA', 'Universal 类型需要至少一个节点。', '补充节点内容后重试。');
    }
    return { ...data, title, items, graphData: resolved };
  }

  if (dataShapeOf(type) === 'arch') {
    const resolved = archData ?? deriveArch(items);
    if (!resolved.zones.length) {
      throw new AppError('EMPTY_DATA', 'Architecture 类型需要至少一个分区。', '补充分区内容后重试。');
    }
    return { ...data, title, items, archData: resolved };
  }

  if (items.length === 0) {
    throw new AppError(
      'EMPTY_DATA',
      '没有可绘制的内容：AI 返回的条目为空。',
      '换一种描述，或用 --type 指定图表类型后重试。',
    );
  }

  return { ...data, title, items };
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
        groups: [{ id: 'group-1', label: '', items: items.map((item) => ({ id: item.id, label: item.label, description: item.description })) }],
      },
    ],
    bands: [],
    edges: [],
  };
}

function normalizeItem(item: DiagramItem, index: number): DiagramItem {
  const label = truncate(item.label ?? '', MAX_LABEL_LENGTH);
  const description = item.description ? truncate(item.description, MAX_DESCRIPTION_LENGTH) : undefined;
  return {
    ...item,
    id: item.id && item.id.trim() ? item.id.trim() : `item-${index}`,
    label,
    description,
  };
}

function truncate(text: string, max: number): string {
  const trimmed = text.trim();
  return trimmed.length > max ? `${trimmed.slice(0, max - 1)}…` : trimmed;
}
